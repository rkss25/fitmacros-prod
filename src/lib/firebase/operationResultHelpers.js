import {
  FIREBASE_READ_RESULT_STATUS,
  FIREBASE_WRITE_RESULT_STATUS,
} from './operationResult';

function cloneFallback(value) {
  if (Array.isArray(value)) return [...value];
  if (value && typeof value === 'object') return { ...value };
  return value;
}

export function unwrapFirebaseReadResult(result, fallbackValue = null) {
  if (!result || typeof result !== 'object' || !('status' in result)) {
    return result;
  }

  if (result.status === FIREBASE_READ_RESULT_STATUS.success) {
    return result.data;
  }

  if (result.status === FIREBASE_READ_RESULT_STATUS.missing) {
    return null;
  }

  if (result.status === FIREBASE_READ_RESULT_STATUS.unavailable) {
    if (typeof result.data !== 'undefined' && result.data !== null) {
      return result.data;
    }
    return cloneFallback(fallbackValue);
  }

  return cloneFallback(fallbackValue);
}

export function assertFirebaseWriteSucceeded(result, fallbackMessage = 'Unable to save your changes right now.') {
  if (!result || typeof result !== 'object' || !('status' in result)) {
    return result;
  }

  if (
    result.status === FIREBASE_WRITE_RESULT_STATUS.success ||
    result.status === FIREBASE_WRITE_RESULT_STATUS.alreadyApplied
  ) {
    return result.data;
  }

  const error = new Error(fallbackMessage);
  error.code = result.reasonCode || 'firebase_write_failed';
  error.reasonCode = result.reasonCode || 'firebase_write_failed';
  throw error;
}
