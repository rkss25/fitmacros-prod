import { runtimeConfig } from '../config/runtimeConfig';
import { buildBaseEventPayload } from './eventCatalog';
import { logInfo, logWarn } from './logger';
import {
  getObservabilityRecords,
  publishObservabilityRecord,
} from './transport';

const analyticsUserContext = {
  userId: null,
  plan: 'free',
};

export function setAnalyticsUserContext({ userId = null, plan = 'free' } = {}) {
  analyticsUserContext.userId = userId || null;
  analyticsUserContext.plan = plan || 'free';
}

export function clearAnalyticsUserContext() {
  analyticsUserContext.userId = null;
  analyticsUserContext.plan = 'free';
}

export function trackEvent(name, payload = {}) {
  if (!name) {
    logWarn('Analytics event skipped because no name was provided.');
    return null;
  }

  const event = {
    name,
    ...buildBaseEventPayload(payload),
    userId: analyticsUserContext.userId,
    plan: analyticsUserContext.plan,
  };

  publishObservabilityRecord('analytics', event, {
    eventName: name,
  });

  if (runtimeConfig.observability.analyticsDebug) {
    logInfo(`Analytics event: ${name}`, {
      ...event,
      forceConsole: true,
    });
  }
  return event;
}

export function getTrackedEvents() {
  return getObservabilityRecords('analytics').map((record) => record.payload);
}

// FILE: /src/lib/observability/analytics.js