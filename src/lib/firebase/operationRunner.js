import { reportError } from '../observability/errorReporter';
import { logInfo, logWarn } from '../observability/logger';
import { buildNetworkFailure } from '../network/networkErrors';
import { runResilientWrite } from '../network/resilientFirestore';
import { runResilientRead } from '../network/resilientReads';
import { getDataLayerReasonCode, isDataLayerError } from '../runtime/dataLayerErrors';
import {
  ensureFirebaseSession,
  markFirebaseSessionDegraded,
} from './sessionController';
import {
  readMissing,
  readRejected,
  readSuccess,
  readUnavailable,
  writeAlreadyApplied,
  writeRejected,
  writeSuccess,
  writeUnavailable,
} from './operationResult';
import { resolveReadPolicy, resolveReadUnavailableData } from './readPolicy';
import { resolveWritePolicy } from './writePolicy';

const DURABLE_REJECTION_CODES = new Set([
  'already-exists',
  'invalid-argument',
  'not-found',
  'out-of-range',
]);

function normalizeOperationName(operationName) {
  return String(operationName || 'firebase.operation')
    .trim()
    .replace(/\s+/g, '_') || 'firebase.operation';
}

function normalizeUid(uid) {
  return String(uid || '').trim();
}

function getErrorCode(error) {
  return String(error?.code || '')
    .replace(/^firestore\//, '')
    .replace(/^functions\//, '')
    .trim()
    .toLowerCase();
}

function buildReasonCode(error, fallback = 'firebase_operation_failed') {
  return getDataLayerReasonCode(error) || String(fallback || 'firebase_operation_failed')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function isDurableRejectedError(error, { retriedSessionRecovery = false } = {}) {
  const code = getErrorCode(error);

  if (DURABLE_REJECTION_CODES.has(code)) {
    return true;
  }

  if (code === 'permission-denied' && retriedSessionRecovery) {
    return true;
  }

  return false;
}

function isMissingReadResult(result, policy) {
  if (typeof policy.isMissing === 'function') {
    return Boolean(policy.isMissing(result));
  }

  return policy.missingAsNull && (result === null || typeof result === 'undefined');
}

function isAlreadyAppliedWriteResult(result, policy) {
  if (typeof policy.isAlreadyApplied === 'function') {
    return Boolean(policy.isAlreadyApplied(result));
  }

  return Boolean(result?.alreadyApplied);
}

async function ensureSessionIfNeeded(uid, operationName, reason, options = {}) {
  if (!uid) {
    return { skipped: true, reasonCode: 'session_missing_uid' };
  }

  return ensureFirebaseSession({
    uid,
    reason: reason || operationName,
    force: Boolean(options.force),
    forceRefreshToken: Boolean(options.forceRefreshToken),
  });
}

async function recoverSessionBeforeRetry(uid, operationName, error) {
  if (!uid) {
    return { skipped: true, reasonCode: 'session_missing_uid' };
  }

  const reasonCode = buildReasonCode(error, 'firebase_operation_recovery');
  markFirebaseSessionDegraded(reasonCode, {
    uid,
    operationName,
  });

  return ensureFirebaseSession({
    uid,
    reason: `${operationName}_retry`,
    force: true,
    forceRefreshToken: true,
  });
}

export function classifyFirebaseOperationError(error, options = {}) {
  const normalizedError = buildNetworkFailure(error);
  const reasonCode = buildReasonCode(normalizedError, 'firebase_operation_failed');
  const retriedSessionRecovery = Boolean(options.retriedSessionRecovery);

  if (isDurableRejectedError(normalizedError, { retriedSessionRecovery })) {
    return Object.freeze({
      kind: 'rejected',
      reasonCode,
      recoverable: false,
      error: normalizedError,
    });
  }

  if (normalizedError.isOfflineError) {
    return Object.freeze({
      kind: 'unavailable',
      reasonCode: reasonCode || 'data_layer_offline',
      recoverable: true,
      error: normalizedError,
    });
  }

  if (normalizedError.isNetworkError || isDataLayerError(normalizedError)) {
    return Object.freeze({
      kind: 'unavailable',
      reasonCode,
      recoverable: true,
      error: normalizedError,
    });
  }

  return Object.freeze({
    kind: 'rejected',
    reasonCode,
    recoverable: false,
    error: normalizedError,
  });
}

export async function readWithFirebaseSession(options = {}) {
  const operationName = normalizeOperationName(options.operationName || 'firebase.read');
  const uid = normalizeUid(options.uid);
  const policy = resolveReadPolicy(options);
  let retriedSessionRecovery = false;

  if (typeof options.run !== 'function') {
    throw new Error('readWithFirebaseSession requires a run function.');
  }

  await ensureSessionIfNeeded(uid, operationName, operationName, {
    force: false,
    forceRefreshToken: false,
  });

  try {
    const result = await runResilientRead({
      operationName,
      dedupeKeyParts: options.dedupeKeyParts || [uid],
      action: options.run,
      maxRetries: policy.maxRetries,
      retryDelayMs: policy.retryDelayMs,
      fallbackMessage: 'Data is temporarily unavailable.',
      allowFallbackOnNetworkError: false,
    });

    if (isMissingReadResult(result, policy)) {
      return readMissing();
    }

    return readSuccess(result);
  } catch (error) {
    const firstClassification = classifyFirebaseOperationError(error);

    if (firstClassification.recoverable && policy.recoverBeforeRetry && uid) {
      retriedSessionRecovery = true;
      await recoverSessionBeforeRetry(uid, operationName, firstClassification.error);

      try {
        const retryResult = await runResilientRead({
          operationName: `${operationName}.sessionRetry`,
          dedupeKeyParts: options.dedupeKeyParts || [uid, 'sessionRetry'],
          action: options.run,
          maxRetries: 1,
          retryDelayMs: 0,
          fallbackMessage: 'Data is temporarily unavailable.',
          allowFallbackOnNetworkError: false,
        });

        if (isMissingReadResult(retryResult, policy)) {
          return readMissing();
        }

        logInfo('Firebase read recovered after session refresh.', {
          area: 'firebase_operation',
          action: 'read_recovered_after_session_refresh',
          operationName,
        });

        return readSuccess(retryResult);
      } catch (retryError) {
        const retryClassification = classifyFirebaseOperationError(retryError, {
          retriedSessionRecovery,
        });

        if (retryClassification.kind === 'rejected') {
          return readRejected(retryClassification.reasonCode);
        }

        reportError(retryClassification.error, {
          area: 'firebase_operation',
          action: 'read_unavailable_after_session_recovery',
          operationName,
          reasonCode: retryClassification.reasonCode,
        });

        return readUnavailable(
          resolveReadUnavailableData(policy, options.fallbackData),
          retryClassification.reasonCode
        );
      }
    }

    if (firstClassification.kind === 'rejected') {
      return readRejected(firstClassification.reasonCode);
    }

    logWarn('Firebase read unavailable; returning product-safe read result.', {
      area: 'firebase_operation',
      action: 'read_unavailable',
      operationName,
      reasonCode: firstClassification.reasonCode,
    });

    return readUnavailable(
      resolveReadUnavailableData(policy, options.fallbackData),
      firstClassification.reasonCode
    );
  }
}

export async function writeWithFirebaseSession(options = {}) {
  const operationName = normalizeOperationName(options.operationName || 'firebase.write');
  const uid = normalizeUid(options.uid);
  const policy = resolveWritePolicy(options);

  if (typeof options.run !== 'function') {
    throw new Error('writeWithFirebaseSession requires a run function.');
  }

  await ensureSessionIfNeeded(uid, operationName, operationName, {
    force: false,
    forceRefreshToken: false,
  });

  try {
    const result = await runResilientWrite({
      operationName,
      dedupeKeyParts: [uid, policy.idempotencyKey || '', ...(options.dedupeKeyParts || [])],
      action: options.run,
      maxRetries: policy.maxRetries,
      retryDelayMs: policy.retryDelayMs,
      recover: policy.recoverBeforeRetry && uid
        ? async ({ error }) => recoverSessionBeforeRetry(uid, operationName, error)
        : null,
      observabilityContext: {
        area: 'firebase_operation',
        action: operationName,
        operationName,
      },
    });

    if (isAlreadyAppliedWriteResult(result, policy)) {
      return writeAlreadyApplied(result);
    }

    return writeSuccess(result);
  } catch (error) {
    const classification = classifyFirebaseOperationError(error, {
      retriedSessionRecovery: policy.recoverBeforeRetry,
    });

    if (classification.kind === 'rejected') {
      return writeRejected(classification.reasonCode);
    }

    markFirebaseSessionDegraded(classification.reasonCode, {
      uid,
      operationName,
    });

    reportError(classification.error, {
      area: 'firebase_operation',
      action: 'write_unavailable',
      operationName,
      reasonCode: classification.reasonCode,
    });

    return writeUnavailable(classification.reasonCode);
  }
}
