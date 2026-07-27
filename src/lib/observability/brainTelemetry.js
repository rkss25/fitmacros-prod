import { trackEvent } from './analytics';
import { analyticsEvents } from './eventCatalog';

const telemetryFingerprints = new Map();
const MAX_REASON_CODES = 5;

function normalizeReasonCodes(value = []) {
  return [...new Set((Array.isArray(value) ? value : [])
    .map((item) => String(item || '').trim())
    .filter(Boolean))]
    .slice(0, MAX_REASON_CODES);
}

function trackOnce(eventName, dedupeKey, payload = {}) {
  const fingerprint = JSON.stringify(payload);
  const key = `${eventName}:${dedupeKey}`;
  if (telemetryFingerprints.get(key) === fingerprint) return null;
  telemetryFingerprints.set(key, fingerprint);
  return trackEvent(eventName, payload);
}

export function trackBrainStrategyLifecycle(strategy = null, options = {}) {
  if (!strategy?.strategyId) return null;

  return trackOnce(
    analyticsEvents.brainStrategyLifecycleChanged,
    `${String(options?.scopeKey || 'global')}:${strategy.strategyId}`,
    {
      strategyId: String(strategy.strategyId),
      status: String(strategy.status || ''),
      event: String(strategy?.lifecycle?.event || ''),
      primaryObjective: String(strategy.primaryObjective || ''),
      evidenceTrend: String(strategy?.lifecycle?.evidenceTrend || ''),
      confidence: String(strategy.confidence || ''),
      confidenceScore: Number(strategy.confidenceScore || 0),
      manualTargetProtected: Boolean(strategy?.guardrails?.manualTargetProtected),
      reasonCodes: normalizeReasonCodes([
        ...(strategy?.lifecycle?.reasons || []),
        ...(strategy?.lifecycle?.invalidationReasons || []),
      ]),
    }
  );
}

export function trackBrainMemoryOutcome(kind, outcome = {}, options = {}) {
  const eventName = kind === 'load'
    ? analyticsEvents.brainMemoryLoadOutcome
    : analyticsEvents.brainMemoryWriteOutcome;
  const payload = {
    outcome: String(outcome?.status || outcome?.outcome || 'unknown'),
    reasonCode: String(outcome?.reason || outcome?.reasonCode || ''),
    hasSnapshot: Boolean(outcome?.hasSnapshot),
    patternCount: Math.max(0, Number(outcome?.patternCount || 0)),
  };

  return trackOnce(
    eventName,
    `${String(options?.scopeKey || 'global')}:${kind}:${payload.outcome}:${payload.reasonCode}`,
    payload
  );
}

export function trackBrainObservedTdee(metabolism = null, options = {}) {
  if (!metabolism) return null;

  const payload = {
    status: String(metabolism.status || 'insufficient'),
    confidence: String(metabolism.confidence || 'insufficient'),
    confidenceScore: Number(metabolism.confidenceScore || 0),
    recommendedUse: String(metabolism.recommendedUse || 'formula_tdee_only'),
    canInformRecommendations: Boolean(metabolism.canInformRecommendations),
    reasonCodes: normalizeReasonCodes(metabolism.reasons),
  };

  return trackOnce(
    analyticsEvents.brainObservedTdeeEvaluated,
    `${String(options?.scopeKey || 'global')}:${payload.status}:${payload.confidence}:${payload.recommendedUse}`,
    payload
  );
}

export function trackBrainSurfaceSuppression(surface, diagnostics = {}) {
  const suppressedCount = Math.max(0, Number(diagnostics?.suppressedCount || 0));
  if (!suppressedCount) return null;

  const payload = {
    surface: String(surface || 'unknown'),
    strategyFamily: String(diagnostics?.strategyFamily || ''),
    suppressedCount,
    reasonCodes: normalizeReasonCodes(diagnostics?.reasons),
  };

  return trackOnce(
    analyticsEvents.brainSurfaceGuidanceSuppressed,
    `${payload.surface}:${payload.strategyFamily}`,
    payload
  );
}

export function clearBrainTelemetryForTests() {
  telemetryFingerprints.clear();
}
