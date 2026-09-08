import { readClientEnvironment } from '../../runtime/config/clientEnvironment';
import { logInfo, logWarn } from '../observability/logger';
import { buildNetworkFailure } from './networkErrors';
import { resolveReadFallbackValue } from './readPolicy';

const DEFAULT_MAX_RETRIES = 2;
const DEFAULT_RETRY_DELAY_MS = 250;
const inFlightReads = new Map();

function delay(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function buildRetryDelay(attempt, retryDelayMs) {
  return retryDelayMs * Math.max(attempt, 1);
}

function buildRequestKey(operationName, dedupeKeyParts) {
  return `${operationName || 'read'}::${JSON.stringify(dedupeKeyParts || [])}`;
}

async function executeResilientRead({
  operationName,
  action,
  maxRetries,
  retryDelayMs,
  fallbackMessage,
  allowFallbackOnNetworkError,
  fallbackValue,
}) {
  let attempt = 0;

  while (attempt < maxRetries) {
    attempt += 1;

    try {
      return await action();
    } catch (error) {
      const normalizedError = buildNetworkFailure(error, fallbackMessage);
      const canRetry =
        normalizedError.isNetworkError &&
        !normalizedError.isOfflineError &&
        attempt < maxRetries;

      if (canRetry) {
        const retryDelay = buildRetryDelay(attempt, retryDelayMs);

        logWarn('Retrying resilient Firestore read after network failure.', {
          area: 'network',
          action: 'retry_read',
          operationName,
          attempt,
          retryDelay,
        });

        await delay(retryDelay);
        continue;
      }

      if (allowFallbackOnNetworkError && normalizedError.isNetworkError) {
        const resolvedFallbackValue = resolveReadFallbackValue(fallbackValue);

        logWarn('Applying fallback value for resilient Firestore read.', {
          area: 'network',
          action: 'apply_read_fallback',
          operationName,
          attempt,
          usedFallback: true,
          isOfflineError: Boolean(normalizedError.isOfflineError),
        });

        return resolvedFallbackValue;
      }

      throw normalizedError;
    }
  }

  throw buildNetworkFailure(
    new Error('Read retry limit exceeded.'),
    fallbackMessage
  );
}

export async function runResilientRead({
  operationName,
  dedupeKeyParts = [],
  action,
  maxRetries = DEFAULT_MAX_RETRIES,
  retryDelayMs = DEFAULT_RETRY_DELAY_MS,
  fallbackMessage = 'Unable to load data right now. Please try again.',
  allowFallbackOnNetworkError = false,
  fallbackValue = null,
}) {
  if (typeof action !== 'function') {
    throw new Error('runResilientRead requires an action function.');
  }

  const requestKey = buildRequestKey(operationName, dedupeKeyParts);

  if (inFlightReads.has(requestKey)) {
    if (readClientEnvironment().DEV) {
      logInfo('Reusing in-flight resilient read request.', {
        area: 'network',
        action: 'dedupe_read_request',
        operationName,
        requestKey,
      });
    }

    return inFlightReads.get(requestKey);
  }

  const pendingRequest = executeResilientRead({
    operationName,
    action,
    maxRetries,
    retryDelayMs,
    fallbackMessage,
    allowFallbackOnNetworkError,
    fallbackValue,
  });

  inFlightReads.set(requestKey, pendingRequest);

  try {
    return await pendingRequest;
  } finally {
    inFlightReads.delete(requestKey);
  }
}

// FILE: /src/lib/network/resilientReads.js
