import { getRuntimeConfigIssues, runtimeConfig } from '../config/runtimeConfig';
import { isOnline } from '../network/networkStatus';
import { trackEvent } from './analytics';
import { analyticsEvents } from './eventCatalog';
import { logInfo } from './logger';

export function buildReleaseReadinessSnapshot(extra = {}) {
  return {
    appEnv: runtimeConfig.app.env,
    appVersion: runtimeConfig.app.version,
    online: isOnline(),
    remoteObservabilityEnabled:
      Boolean(runtimeConfig.observability.ingestUrl) ||
      Boolean(runtimeConfig.observability.sentryDsn),
    analyticsDebug: Boolean(runtimeConfig.observability.analyticsDebug),
    runtimeConfigIssues: getRuntimeConfigIssues(runtimeConfig),
    capturedAt: new Date().toISOString(),
    ...extra,
  };
}

export function captureReleaseReadinessSnapshot(extra = {}) {
  const snapshot = buildReleaseReadinessSnapshot(extra);

  logInfo('Release readiness snapshot captured.', snapshot);
  trackEvent(analyticsEvents.releaseHealthSnapshotCaptured, {
    runtimeConfigIssueCount: snapshot.runtimeConfigIssues.length,
    remoteObservabilityEnabled: snapshot.remoteObservabilityEnabled,
    online: snapshot.online,
  });

  return snapshot;
}

// FILE: /src/lib/observability/releaseReadiness.js