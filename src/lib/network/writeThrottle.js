import { logWarn } from '../observability/logger';

const DEFAULT_WINDOW_MS = 60_000;
const DEFAULT_MAX_WRITES_PER_WINDOW = 30;

const writeTimestamps = new Map();

function pruneExpiredTimestamps(key, windowMs) {
  const timestamps = writeTimestamps.get(key);

  if (!timestamps || timestamps.length === 0) {
    return [];
  }

  const cutoff = Date.now() - windowMs;
  const pruned = timestamps.filter((ts) => ts > cutoff);
  writeTimestamps.set(key, pruned);
  return pruned;
}

export function isWriteThrottled(
  operationKey,
  {
    windowMs = DEFAULT_WINDOW_MS,
    maxWrites = DEFAULT_MAX_WRITES_PER_WINDOW,
  } = {}
) {
  const recent = pruneExpiredTimestamps(operationKey, windowMs);
  return recent.length >= maxWrites;
}

export function recordWrite(operationKey) {
  const existing = writeTimestamps.get(operationKey) || [];
  existing.push(Date.now());
  writeTimestamps.set(operationKey, existing);
}

export function guardWrite(
  operationKey,
  {
    windowMs = DEFAULT_WINDOW_MS,
    maxWrites = DEFAULT_MAX_WRITES_PER_WINDOW,
  } = {}
) {
  if (isWriteThrottled(operationKey, { windowMs, maxWrites })) {
    logWarn('Client write throttle exceeded. Blocking write.', {
      area: 'network',
      action: 'write_throttle_blocked',
      operationKey,
      maxWrites,
      windowMs,
    });

    throw new Error(
      'You are making changes too quickly. Please wait a moment and try again.'
    );
  }

  recordWrite(operationKey);
}

export function getWriteCountInWindow(
  operationKey,
  windowMs = DEFAULT_WINDOW_MS
) {
  return pruneExpiredTimestamps(operationKey, windowMs).length;
}

export function resetWriteThrottle(operationKey) {
  if (operationKey) {
    writeTimestamps.delete(operationKey);
  } else {
    writeTimestamps.clear();
  }
}

// FILE: /src/lib/network/writeThrottle.js
