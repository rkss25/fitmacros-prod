import { logInfo, logWarn } from '../observability/logger';
import { trackPerformanceEvent } from '../observability/performanceMetrics';
import { isDataLayerError } from '../runtime/dataLayerErrors';
import { buildNetworkFailure } from './networkErrors';
import { isOnline } from './networkStatus';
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

function getRecoverableWriteErrorCode(error) {
  return String(error?.code || '')
    .replace(/^firestore\//, '')
    .trim()
    .toLowerCase();
}

function isRecoverableWriteError(error) {
  if (error?.isNetworkError || error?.isOfflineError) {
    return true;
  }

  const code = getRecoverableWriteErrorCode(error);
  if (
    [
      'aborted',
      'cancelled',
      'deadline-exceeded',
      'failed-precondition',
      'internal',
      'permission-denied',
      'resource-exhausted',
      'unauthenticated',
      'unavailable',
      'unknown',
    ].includes(code)
  ) {
    return true;
  }

  return (
    isDataLayerError(error) &&
    !['already-exists', 'invalid-argument', 'not-found', 'out-of-range'].includes(code)
  );
}

async function runRecoveryHook(recover, operationName, attempt, error) {
  if (typeof recover !== 'function') {
    return;
  }

  try {
    await recover({ operationName, attempt, error });
  } catch (recoveryError) {
    logWarn('Firestore write recovery hook failed before retry.', {
      area: 'network',
      action: 'recover_write_session_failed',
      operationName,
      attempt,
      errorCode: recoveryError?.code || '',
    });
  }
}

async function executeResilientAction({
  operationName,
  action,
  maxRetries,
  retryDelayMs,
  recover,
}) {
  let attempt = 0;

  while (attempt < maxRetries) {
    attempt += 1;

    if (!isOnline()) {
      logWarn('Write blocked while device is offline.', {
        area: 'network',
        action: 'block_offline_write',
        operationName,
        attempt,
      });

      const offlineError = new Error('client is offline');
      offlineError.code = 'unavailable';
      throw buildNetworkFailure(
        offlineError,
        'You’re offline. Connect and try again.'
      );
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
        isRecoverableWriteError(normalizedError) && attempt < maxRetries;

      if (!shouldRetry) {
        throw normalizedError;
      }

      await runRecoveryHook(recover, operationName, attempt, normalizedError);

      const retryDelay = buildRetryDelay(attempt, retryDelayMs);

      logWarn('Retrying resilient Firestore write after recoverable data-layer failure.', {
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
  recover = null,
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
    recover,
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
