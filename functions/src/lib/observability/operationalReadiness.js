import { trackEvent } from './analytics';
import { analyticsEvents } from './eventCatalog';
import { logInfo, logWarn } from './logger';
import { buildStartupDiagnostics } from './startupDiagnostics';

export const rolloutRecommendation = Object.freeze({
  GO: 'go',
  CAUTION: 'caution',
  BLOCK: 'block',
});

function buildDecisionReasons(diagnostics) {
  const reasons = [];

  for (const check of diagnostics.checks) {
    if (check.status === 'fail' || check.status === 'warn') {
      reasons.push({
        id: check.id,
        status: check.status,
        detail: check.detail,
      });
    }
  }

  return reasons;
}

function resolveRolloutRecommendation(diagnostics) {
  if (diagnostics.counts.fail > 0) {
    return rolloutRecommendation.BLOCK;
  }

  if (diagnostics.counts.warn > 0) {
    return rolloutRecommendation.CAUTION;
  }

  return rolloutRecommendation.GO;
}

function buildOperationalSummary(diagnostics) {
  const recommendation = resolveRolloutRecommendation(diagnostics);

  return {
    recommendation,
    overallStatus: diagnostics.overallStatus,
    counts: diagnostics.counts,
    reasons: buildDecisionReasons(diagnostics),
    capturedAt: new Date().toISOString(),
  };
}

export function buildOperationalReadiness(extra = {}) {
  const diagnostics = buildStartupDiagnostics(extra);
  const summary = buildOperationalSummary(diagnostics);

  return {
    summary,
    diagnostics,
    capturedAt: new Date().toISOString(),
  };
}

export function captureOperationalReadiness(extra = {}) {
  const readiness = buildOperationalReadiness(extra);

  if (readiness.summary.recommendation === rolloutRecommendation.BLOCK) {
    logWarn('Operational readiness indicates rollout should be blocked.', readiness);
  } else if (
    readiness.summary.recommendation === rolloutRecommendation.CAUTION
  ) {
    logWarn(
      'Operational readiness indicates rollout should proceed with caution.',
      readiness
    );
  } else {
    logInfo('Operational readiness captured.', readiness);
  }

  trackEvent(analyticsEvents.operationalReadinessCaptured, {
    recommendation: readiness.summary.recommendation,
    overallStatus: readiness.summary.overallStatus,
    passCount: readiness.summary.counts.pass,
    warnCount: readiness.summary.counts.warn,
    failCount: readiness.summary.counts.fail,
  });

  return readiness;
}

// FILE: /src/lib/observability/operationalReadiness.js