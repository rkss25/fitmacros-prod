export const FIREBASE_WRITE_PRIORITY = Object.freeze({
  userAction: 'user-action',
  background: 'background',
  maintenance: 'maintenance',
});

const DEFAULT_WRITE_POLICY = Object.freeze({
  priority: FIREBASE_WRITE_PRIORITY.userAction,
  maxRetries: 2,
  retryDelayMs: 350,
  recoverBeforeRetry: true,
  requireIdempotencyForRetry: false,
});

function normalizePriority(priority, userAction) {
  if (Object.values(FIREBASE_WRITE_PRIORITY).includes(priority)) {
    return priority;
  }

  return userAction === false
    ? FIREBASE_WRITE_PRIORITY.background
    : DEFAULT_WRITE_POLICY.priority;
}

export function resolveWritePolicy(options = {}) {
  const priority = normalizePriority(options.priority, options.userAction);
  const hasIdempotencyKey = Boolean(String(options.idempotencyKey || '').trim());
  const requireIdempotencyForRetry = Boolean(options.requireIdempotencyForRetry);
  const requestedMaxRetries = Number.isFinite(Number(options.maxRetries))
    ? Math.max(Number(options.maxRetries), 1)
    : DEFAULT_WRITE_POLICY.maxRetries;
  const maxRetries = requireIdempotencyForRetry && !hasIdempotencyKey
    ? 1
    : requestedMaxRetries;

  return Object.freeze({
    ...DEFAULT_WRITE_POLICY,
    ...options,
    priority,
    idempotencyKey: String(options.idempotencyKey || '').trim(),
    hasIdempotencyKey,
    maxRetries,
    retryDelayMs: Number.isFinite(Number(options.retryDelayMs))
      ? Math.max(Number(options.retryDelayMs), 0)
      : DEFAULT_WRITE_POLICY.retryDelayMs,
    recoverBeforeRetry: options.recoverBeforeRetry !== false,
    requireIdempotencyForRetry,
  });
}
