export const FIREBASE_READ_PRIORITY = Object.freeze({
  critical: 'critical',
  passive: 'passive',
});

export const FIREBASE_STALE_DATA_POLICY = Object.freeze({
  none: 'none',
  keepLastKnown: 'keep-last-known',
  fallback: 'fallback',
});

const DEFAULT_READ_POLICY = Object.freeze({
  priority: FIREBASE_READ_PRIORITY.passive,
  staleDataPolicy: FIREBASE_STALE_DATA_POLICY.none,
  maxRetries: 1,
  retryDelayMs: 250,
  recoverBeforeRetry: true,
  missingAsNull: true,
});

function cloneData(value) {
  if (Array.isArray(value)) {
    return [...value];
  }

  if (value && typeof value === 'object') {
    return { ...value };
  }

  return value;
}

function normalizePriority(priority) {
  return Object.values(FIREBASE_READ_PRIORITY).includes(priority)
    ? priority
    : DEFAULT_READ_POLICY.priority;
}

function normalizeStaleDataPolicy(staleDataPolicy) {
  return Object.values(FIREBASE_STALE_DATA_POLICY).includes(staleDataPolicy)
    ? staleDataPolicy
    : DEFAULT_READ_POLICY.staleDataPolicy;
}

export function resolveReadPolicy(options = {}) {
  const priority = normalizePriority(options.priority);
  const staleDataPolicy = normalizeStaleDataPolicy(options.staleDataPolicy);

  return Object.freeze({
    ...DEFAULT_READ_POLICY,
    ...options,
    priority,
    staleDataPolicy,
    maxRetries: Number.isFinite(Number(options.maxRetries))
      ? Math.max(Number(options.maxRetries), 1)
      : DEFAULT_READ_POLICY.maxRetries,
    retryDelayMs: Number.isFinite(Number(options.retryDelayMs))
      ? Math.max(Number(options.retryDelayMs), 0)
      : DEFAULT_READ_POLICY.retryDelayMs,
    recoverBeforeRetry: options.recoverBeforeRetry !== false,
    missingAsNull: options.missingAsNull !== false,
  });
}

export function resolveReadUnavailableData(policy = {}, fallbackData = null) {
  if (policy.staleDataPolicy === FIREBASE_STALE_DATA_POLICY.keepLastKnown) {
    return cloneData(policy.lastKnownData ?? fallbackData ?? null);
  }

  if (policy.staleDataPolicy === FIREBASE_STALE_DATA_POLICY.fallback) {
    return cloneData(policy.fallbackData ?? fallbackData ?? null);
  }

  return null;
}
