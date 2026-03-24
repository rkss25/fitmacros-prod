import { runtimeConfig } from '../config/runtimeConfig';
import { isOnline } from '../network/networkStatus';
import { trackEvent } from './analytics';
import { analyticsEvents } from './eventCatalog';
import { logInfo, logWarn } from './logger';
import { buildReleaseReadinessSnapshot } from './releaseReadiness';

const CHECK_STATUS = Object.freeze({
  PASS: 'pass',
  WARN: 'warn',
  FAIL: 'fail',
});

function buildCheck(id, label, status, detail) {
  return {
    id,
    label,
    status,
    detail,
  };
}

function summarizeCheckStatuses(checks) {
  const counts = {
    pass: 0,
    warn: 0,
    fail: 0,
  };

  for (const check of checks) {
    if (check?.status === CHECK_STATUS.FAIL) {
      counts.fail += 1;
      continue;
    }

    if (check?.status === CHECK_STATUS.WARN) {
      counts.warn += 1;
      continue;
    }

    counts.pass += 1;
  }

  return counts;
}

function resolveOverallStatus(checks) {
  if (checks.some((check) => check.status === CHECK_STATUS.FAIL)) {
    return CHECK_STATUS.FAIL;
  }

  if (checks.some((check) => check.status === CHECK_STATUS.WARN)) {
    return CHECK_STATUS.WARN;
  }

  return CHECK_STATUS.PASS;
}

function buildStartupSmokeChecklistFromSnapshot(releaseSnapshot) {
  const checks = [];

  checks.push(
    buildCheck(
      'runtime_config',
      'Runtime config validation',
      releaseSnapshot.runtimeConfigIssues.length
        ? CHECK_STATUS.FAIL
        : CHECK_STATUS.PASS,
      releaseSnapshot.runtimeConfigIssues.length
        ? `Found ${releaseSnapshot.runtimeConfigIssues.length} runtime config issue(s).`
        : 'No runtime config issues detected.'
    )
  );

  checks.push(
    buildCheck(
      'network_status',
      'Network availability at startup',
      releaseSnapshot.online ? CHECK_STATUS.PASS : CHECK_STATUS.WARN,
      releaseSnapshot.online
        ? 'Browser reported online during startup.'
        : 'Browser reported offline during startup.'
    )
  );

  checks.push(
    buildCheck(
      'observability_transport',
      'Observability transport readiness',
      runtimeConfig.observability.ingestUrl
        ? CHECK_STATUS.PASS
        : CHECK_STATUS.WARN,
      runtimeConfig.observability.ingestUrl
        ? 'Remote observability ingest is configured.'
        : 'Remote observability ingest is not configured; local-only telemetry remains active.'
    )
  );

  checks.push(
    buildCheck(
      'app_version',
      'Application version labeling',
      runtimeConfig.app.version &&
        runtimeConfig.app.version.trim().toLowerCase() !== 'dev'
        ? CHECK_STATUS.PASS
        : runtimeConfig.app.isProduction
        ? CHECK_STATUS.FAIL
        : CHECK_STATUS.WARN,
      runtimeConfig.app.version &&
        runtimeConfig.app.version.trim().toLowerCase() !== 'dev'
        ? `App version is set to "${runtimeConfig.app.version}".`
        : runtimeConfig.app.isProduction
        ? 'Production startup must not use the default "dev" version label.'
        : 'Non-production startup is using the default "dev" version label.'
    )
  );

  checks.push(
    buildCheck(
      'firebase_mode',
      'Firebase environment mode',
      runtimeConfig.app.isProduction && runtimeConfig.firebase.useEmulators
        ? CHECK_STATUS.FAIL
        : runtimeConfig.firebase.useEmulators
        ? CHECK_STATUS.WARN
        : CHECK_STATUS.PASS,
      runtimeConfig.app.isProduction && runtimeConfig.firebase.useEmulators
        ? 'Production build is incorrectly configured to use Firebase emulators.'
        : runtimeConfig.firebase.useEmulators
        ? 'Firebase emulators are enabled for this environment.'
        : 'Firebase is configured for non-emulator mode.'
    )
  );

  checks.push(
    buildCheck(
      'client_preview_billing',
      'Client preview billing safety',
      runtimeConfig.app.isProduction &&
        runtimeConfig.billing.allowClientPreviewBilling
        ? CHECK_STATUS.FAIL
        : runtimeConfig.billing.allowClientPreviewBilling
        ? CHECK_STATUS.WARN
        : CHECK_STATUS.PASS,
      runtimeConfig.app.isProduction &&
        runtimeConfig.billing.allowClientPreviewBilling
        ? 'Client preview billing must be disabled in production.'
        : runtimeConfig.billing.allowClientPreviewBilling
        ? 'Client preview billing is enabled outside production.'
        : 'Client preview billing is disabled.'
    )
  );

  return checks;
}

export function buildStartupSmokeChecklist(extra = {}) {
  const releaseSnapshot = buildReleaseReadinessSnapshot(extra);
  return buildStartupSmokeChecklistFromSnapshot(releaseSnapshot);
}

export function buildStartupDiagnostics(extra = {}) {
  const releaseSnapshot = buildReleaseReadinessSnapshot(extra);
  const checks = buildStartupSmokeChecklistFromSnapshot(releaseSnapshot);
  const counts = summarizeCheckStatuses(checks);
  const overallStatus = resolveOverallStatus(checks);

  return {
    overallStatus,
    counts,
    checks,
    releaseSnapshot,
    capturedAt: new Date().toISOString(),
  };
}

export function captureStartupDiagnostics(extra = {}) {
  const diagnostics = buildStartupDiagnostics(extra);

  if (diagnostics.overallStatus === CHECK_STATUS.FAIL) {
    logWarn('Startup diagnostics detected failing checks.', diagnostics);
  } else {
    logInfo('Startup diagnostics captured.', diagnostics);
  }

  trackEvent(analyticsEvents.startupSmokeChecklistCaptured, {
    overallStatus: diagnostics.overallStatus,
    passCount: diagnostics.counts.pass,
    warnCount: diagnostics.counts.warn,
    failCount: diagnostics.counts.fail,
    online: isOnline(),
  });

  trackEvent(analyticsEvents.startupDiagnosticsCaptured, {
    overallStatus: diagnostics.overallStatus,
    runtimeConfigIssueCount:
      diagnostics.releaseSnapshot.runtimeConfigIssues.length,
    remoteObservabilityEnabled:
      diagnostics.releaseSnapshot.remoteObservabilityEnabled,
    online: diagnostics.releaseSnapshot.online,
  });

  return diagnostics;
}

export const startupDiagnosticsStatus = CHECK_STATUS;

// FILE: /src/lib/observability/startupDiagnostics.js
