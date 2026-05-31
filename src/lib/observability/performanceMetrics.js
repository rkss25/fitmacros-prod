import { trackEvent } from './analytics';
import { analyticsEvents } from './eventCatalog';
import { logInfo, logWarn } from './logger';

function getNowMs() {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now();
  }

  return Date.now();
}

function normalizeDurationMs(durationMs) {
  const parsed = Number(durationMs);

  if (!Number.isFinite(parsed) || parsed < 0) {
    return 0;
  }

  return Math.round(parsed * 100) / 100;
}

function normalizePerformancePayload(payload = {}) {
  const nextPayload = { ...payload };

  if (Object.prototype.hasOwnProperty.call(nextPayload, 'durationMs')) {
    nextPayload.durationMs = normalizeDurationMs(nextPayload.durationMs);
  }

  if (Object.prototype.hasOwnProperty.call(nextPayload, 'repoDurationMs')) {
    nextPayload.repoDurationMs = normalizeDurationMs(nextPayload.repoDurationMs);
  }

  if (Object.prototype.hasOwnProperty.call(nextPayload, 'postRepoStateCommitMs')) {
    nextPayload.postRepoStateCommitMs = normalizeDurationMs(
      nextPayload.postRepoStateCommitMs
    );
  }

  return nextPayload;
}

export function createPerformanceTimer(basePayload = {}) {
  const startedAt = getNowMs();

  return {
    startedAt,
    elapsedMs() {
      return normalizeDurationMs(getNowMs() - startedAt);
    },
    buildPayload(payload = {}) {
      return normalizePerformancePayload({
        ...basePayload,
        ...payload,
        durationMs: getNowMs() - startedAt,
      });
    },
  };
}

export function trackPerformanceEvent(payload = {}) {
  const normalizedPayload = normalizePerformancePayload(payload);
  const durationMs = Number(normalizedPayload.durationMs || 0);
  const level = String(normalizedPayload.level || '').trim().toLowerCase();
  const shouldWarn = level === 'warn' || durationMs >= 2500;
  const message = shouldWarn
    ? 'Performance threshold exceeded.'
    : 'Performance metric captured.';

  trackEvent(analyticsEvents.performanceMetricCaptured, normalizedPayload);

  const logger = shouldWarn ? logWarn : logInfo;
  logger(message, {
    area: normalizedPayload.area || 'performance',
    action: normalizedPayload.action || normalizedPayload.operationName || 'unknown',
    metricName: normalizedPayload.metricName || 'timing',
    durationMs,
    attemptCount: normalizedPayload.attemptCount || 1,
    outcome: normalizedPayload.outcome || 'success',
    details: normalizedPayload,
  });

  return normalizedPayload;
}
