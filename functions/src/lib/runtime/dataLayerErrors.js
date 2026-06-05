const DATA_LAYER_ERROR_CODES = new Set([
  'aborted',
  'already-exists',
  'cancelled',
  'data-loss',
  'deadline-exceeded',
  'failed-precondition',
  'internal',
  'invalid-argument',
  'not-found',
  'out-of-range',
  'permission-denied',
  'resource-exhausted',
  'unauthenticated',
  'unavailable',
  'unknown',
]);

const DATA_LAYER_MESSAGE_MATCHERS = [
  'client is offline',
  'failed to get document',
  'firebase',
  'firestore',
  'missing or insufficient permissions',
  'network request failed',
  'permission denied',
  'quota',
  'transport errored',
  'unavailable',
];

function normalizeErrorCode(error) {
  return String(error?.code || '')
    .replace(/^firestore\//, '')
    .replace(/^functions\//, '')
    .trim()
    .toLowerCase();
}

function normalizeErrorMessage(error) {
  return String(error?.message || '')
    .trim()
    .toLowerCase();
}

export function isDataLayerError(error) {
  if (!error) {
    return false;
  }

  if (error.isNetworkError || error.isOfflineError) {
    return true;
  }

  const code = normalizeErrorCode(error);

  if (code && DATA_LAYER_ERROR_CODES.has(code)) {
    return true;
  }

  const message = normalizeErrorMessage(error);

  return DATA_LAYER_MESSAGE_MATCHERS.some((matcher) => message.includes(matcher));
}

export function getDataLayerReasonCode(error) {
  if (!isDataLayerError(error)) {
    return '';
  }

  const code = normalizeErrorCode(error);

  if (code) {
    return `data_layer_${code.replace(/[^a-z0-9]+/g, '_')}`;
  }

  if (error?.isOfflineError) {
    return 'data_layer_offline';
  }

  if (error?.isNetworkError) {
    return 'data_layer_network';
  }

  return 'data_layer_failure';
}
