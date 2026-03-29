import { runtimeConfig } from '../config/runtimeConfig';
import {
  buildBaseEventPayload,
  getAnalyticsEventDefinition,
  shouldPublishEventToGa,
} from './eventCatalog';
import { logInfo, logWarn } from './logger';
import {
  getObservabilityRecords,
  publishObservabilityRecord,
} from './transport';

const analyticsUserContext = {
  userId: null,
  plan: 'free',
};

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function cleanAnalyticsValue(value) {
  if (value == null) {
    return undefined;
  }

  if (Array.isArray(value)) {
    return value
      .map((item) => cleanAnalyticsValue(item))
      .filter((item) => item !== undefined);
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (isPlainObject(value)) {
    return Object.entries(value).reduce((accumulator, [key, nestedValue]) => {
      const cleanedValue = cleanAnalyticsValue(nestedValue);

      if (cleanedValue !== undefined) {
        accumulator[key] = cleanedValue;
      }

      return accumulator;
    }, {});
  }

  if (Number.isNaN(value)) {
    return undefined;
  }

  return value;
}

function isGaDebugModeEnabled() {
  if (typeof window === 'undefined') {
    return false;
  }

  const hostname = window.location?.hostname || '';
  const search = window.location?.search || '';

  return (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname.startsWith('staging.') ||
    search.includes('ga_debug=1')
  );
}

function buildGaEventPayload(cleanedPayload = {}) {
  const gaPayload = {
    ...cleanedPayload,
    plan: analyticsUserContext.plan || 'free',
  };

  delete gaPayload.userId;
  delete gaPayload.name;
  delete gaPayload.occurredAt;

  if (isGaDebugModeEnabled()) {
    gaPayload.debug_mode = true;
  }

  return cleanAnalyticsValue(gaPayload) || {};
}

function publishGtagEvent(name, payload) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') {
    return;
  }

  try {
    window.gtag('event', name, payload);
  } catch (error) {
    logWarn('GA4 event dispatch failed.', {
      eventName: name,
      reason: error?.message || 'unknown_error',
    });
  }
}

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

  const cleanedPayload = cleanAnalyticsValue(payload) || {};
  const eventDefinition = getAnalyticsEventDefinition(name);
  const event = cleanAnalyticsValue({
    name,
    ...buildBaseEventPayload(cleanedPayload),
    userId: analyticsUserContext.userId,
    plan: analyticsUserContext.plan,
    category: eventDefinition?.category || 'uncategorized',
    owner: eventDefinition?.owner || 'unknown',
  });

  publishObservabilityRecord('analytics', event, {
    eventName: name,
  });

  if (shouldPublishEventToGa(name)) {
    publishGtagEvent(name, buildGaEventPayload(cleanedPayload));
  }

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

export function getAnalyticsUserContext() {
  return {
    userId: analyticsUserContext.userId,
    plan: analyticsUserContext.plan,
  };
}

// FILE: /src/lib/observability/analytics.js
