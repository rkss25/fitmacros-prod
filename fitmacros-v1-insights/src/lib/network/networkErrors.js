const RETRYABLE_NETWORK_CODES = new Set([
  'aborted',
  'cancelled',
  'deadline-exceeded',
  'failed-precondition',
  'resource-exhausted',
  'unavailable',
]);

const OFFLINE_MESSAGE_MATCHERS = [
  'offline',
  'client is offline',
  'network request failed',
  'failed to get document because the client is offline',
];

function normalizeCode(error) {
  return String(error?.code || '')
    .replace(/^firestore\//, '')
    .trim()
    .toLowerCase();
}

function normalizeMessage(error) {
  return String(error?.message || '')
    .trim()
    .toLowerCase();
}

export function isOfflineError(error) {
  const message = normalizeMessage(error);
  return OFFLINE_MESSAGE_MATCHERS.some((matcher) => message.includes(matcher));
}

export function isRetryableNetworkError(error) {
  const code = normalizeCode(error);

  if (RETRYABLE_NETWORK_CODES.has(code)) {
    return true;
  }

  return isOfflineError(error);
}

export function getUserFacingNetworkMessage(
  error,
  fallbackMessage = 'Something went wrong. Please try again.'
) {
  if (isOfflineError(error)) {
    return 'You are offline. Your action will continue when the connection returns.';
  }

  if (isRetryableNetworkError(error)) {
    return 'The connection was unstable. Please try again in a moment.';
  }

  return fallbackMessage;
}

export function buildNetworkFailure(error, fallbackMessage) {
  const wrappedError =
    error instanceof Error ? error : new Error(String(error));

  wrappedError.isNetworkError = isRetryableNetworkError(error);
  wrappedError.isOfflineError = isOfflineError(error);
  wrappedError.userMessage = getUserFacingNetworkMessage(
    error,
    fallbackMessage
  );

  return wrappedError;
}
