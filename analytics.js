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
  if (runtimeConfig.observability.analyticsDebug) {
    return true;
  }

  if (runtimeConfig.app.isDevelopment || runtimeConfig.app.isStaging) {
    return true;
  }

  if (typeof window === 'undefined') {
    return false;
  }

  return window.__FITMACROS_GA_DEBUG__ === true;
}

function publishGtagEvent(name, payload) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') {
    return;
  }

  const gaPayload = {
    ...payload,
  };

  if (isGaDebugModeEnabled() && gaPayload.debug_mode === undefined) {
    gaPayload.debug_mode = true;
  }

  try {
    window.gtag('event', name, gaPayload);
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
  const event = cleanAnalyticsValue({
    name,
    ...buildBaseEventPayload(cleanedPayload),
    userId: analyticsUserContext.userId,
    plan: analyticsUserContext.plan,
  });

  publishObservabilityRecord('analytics', event, {
    eventName: name,
  });

  publishGtagEvent(name, event);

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
