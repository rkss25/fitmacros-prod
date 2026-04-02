import { logInfo, logWarn } from '../observability/logger';
import { trackPerformanceEvent } from '../observability/performanceMetrics';
import { buildNetworkFailure } from './networkErrors';
import { isOnline, waitForOnline } from './networkStatus';
import { guardWrite } from './writeThrottle';

const DEFAULT_MAX_RETRIES = 3;
const DEFAULT_RETRY_DELAY_MS = 350;
const inFlightWrites = new Map();

function delay(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function buildRetryDelay(attempt, retryDelayMs) {
  return retryDelayMs * Math.max(attempt, 1);
}

function buildRequestKey(operationName, dedupeKeyParts) {
  return `${operationName || 'write'}::${JSON.stringify(dedupeKeyParts || [])}`;
}

async function executeResilientAction({
  operationName,
  action,
  maxRetries,
  retryDelayMs,
}) {
  let attempt = 0;

  while (attempt < maxRetries) {
    attempt += 1;

    if (!isOnline()) {
      logWarn('Write paused while device is offline.', {
        area: 'network',
        action: 'wait_for_online',
        operationName,
        attempt,
      });

      await waitForOnline();
    }

    try {
      const result = await action();
      return {
        result,
        attemptCount: attempt,
      };
    } catch (error) {
      const normalizedError = buildNetworkFailure(error);
      const shouldRetry =
        normalizedError.isNetworkError && attempt < maxRetries;

      if (!shouldRetry) {
        throw normalizedError;
      }

      const retryDelay = buildRetryDelay(attempt, retryDelayMs);

      logWarn('Retrying resilient Firestore write after network failure.', {
        area: 'network',
        action: 'retry_write',
        operationName,
        attempt,
        retryDelay,
      });

      await delay(retryDelay);
    }
  }

  throw buildNetworkFailure(
    new Error('Write retry limit exceeded.'),
    'Unable to save your changes right now. Please try again.'
  );
}

export async function runResilientWrite({
  operationName,
  dedupeKeyParts = [],
  action,
  maxRetries = DEFAULT_MAX_RETRIES,
  retryDelayMs = DEFAULT_RETRY_DELAY_MS,
  observabilityContext = {},
}) {
  if (typeof action !== 'function') {
    throw new Error('runResilientWrite requires an action function.');
  }

  guardWrite(operationName || 'default_write');

  const requestKey = buildRequestKey(operationName, dedupeKeyParts);

  if (inFlightWrites.has(requestKey)) {
    logInfo('Reusing in-flight resilient write request.', {
      area: 'network',
      action: 'dedupe_write_request',
      operationName,
      requestKey,
    });

    return inFlightWrites.get(requestKey);
  }

  const startedAt =
    typeof performance !== 'undefined' && typeof performance.now === 'function'
      ? performance.now()
      : Date.now();
  const pendingRequest = executeResilientAction({
    operationName,
    action,
    maxRetries,
    retryDelayMs,
  });

  inFlightWrites.set(requestKey, pendingRequest);

  try {
    const { result, attemptCount } = await pendingRequest;
    const endedAt =
      typeof performance !== 'undefined' && typeof performance.now === 'function'
        ? performance.now()
        : Date.now();

    trackPerformanceEvent({
      area: observabilityContext.area || 'firestore',
      action: observabilityContext.action || operationName || 'write',
      metricName: observabilityContext.metricName || 'firestore_write_duration',
      operationName: operationName || 'write',
      durationMs: endedAt - startedAt,
      attemptCount,
      retryCount: Math.max(Number(attemptCount || 1) - 1, 0),
      deduped: false,
      outcome: 'success',
      ...observabilityContext,
    });

    return result;
  } catch (error) {
    const endedAt =
      typeof performance !== 'undefined' && typeof performance.now === 'function'
        ? performance.now()
        : Date.now();

    trackPerformanceEvent({
      area: observabilityContext.area || 'firestore',
      action: observabilityContext.action || operationName || 'write',
      metricName: observabilityContext.metricName || 'firestore_write_duration',
      operationName: operationName || 'write',
      durationMs: endedAt - startedAt,
      attemptCount: maxRetries,
      retryCount: Math.max(Number(maxRetries || 1) - 1, 0),
      deduped: false,
      outcome: 'failure',
      errorCode: error?.code || '',
      level: 'warn',
      ...observabilityContext,
    });

    throw error;
  } finally {
    inFlightWrites.delete(requestKey);
  }
}
