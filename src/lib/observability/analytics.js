import { runtimeConfig } from '../config/runtimeConfig';
import { canTrackAnalytics, subscribeConsent } from '../consent/consentRuntime';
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

const strictModeDedupWindowByKey = new Map();
const STRICT_MODE_DUPLICATE_WINDOW_MS = 150;

const GA_MEASUREMENT_ID = 'G-54LSJNHQSG';
const GA_SCRIPT_ID = 'fitmacros-ga4-script';
const GA_RUNTIME_CONFIGURED_KEY = '__fitmacrosGaRuntimeConfigured';

let analyticsRuntimeInitialized = false;
let unsubscribeAnalyticsConsent = null;

function ensureGtagRuntime() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  window.dataLayer = window.dataLayer || [];

  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
  }

  if (!window[GA_RUNTIME_CONFIGURED_KEY]) {
    window.gtag('js', new Date());
    window.gtag('config', GA_MEASUREMENT_ID, {
      send_page_view: false,
      debug_mode: isGaDebugModeEnabled(),
    });
    window[GA_RUNTIME_CONFIGURED_KEY] = true;
  }

  if (!document.getElementById(GA_SCRIPT_ID)) {
    const script = document.createElement('script');
    script.id = GA_SCRIPT_ID;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    document.head.appendChild(script);
  }
}

function syncGaRuntimeWithConsent() {
  if (typeof window === 'undefined') {
    return;
  }

  const analyticsAllowed = canTrackAnalytics();
  window[`ga-disable-${GA_MEASUREMENT_ID}`] = !analyticsAllowed;

  if (analyticsAllowed) {
    ensureGtagRuntime();
  }
}

export function initAnalyticsRuntime() {
  if (typeof window === 'undefined') {
    return false;
  }

  if (analyticsRuntimeInitialized) {
    syncGaRuntimeWithConsent();
    return true;
  }

  syncGaRuntimeWithConsent();
  unsubscribeAnalyticsConsent = subscribeConsent(() => {
    syncGaRuntimeWithConsent();
  });
  analyticsRuntimeInitialized = true;
  return true;
}

export function resetAnalyticsRuntimeForTests() {
  if (typeof unsubscribeAnalyticsConsent === 'function') {
    unsubscribeAnalyticsConsent();
  }
  unsubscribeAnalyticsConsent = null;
  analyticsRuntimeInitialized = false;
}
const strictModeDedupableEventNames = new Set([
  'page_view',
  'landing_view',
  'history_viewed',
  'insights_opened',
  'premium_viewed',
]);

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

function buildStrictModeDedupKey(name, payload = {}) {
  if (!strictModeDedupableEventNames.has(name)) {
    return '';
  }

  const pathname = payload?.pathname || '';
  const routeGroup = payload?.routeGroup || '';

  return `${name}:${pathname}:${routeGroup}`;
}

function shouldSuppressImmediateDuplicateEvent(name, payload = {}) {
  const dedupKey = buildStrictModeDedupKey(name, payload);

  if (!dedupKey) {
    return false;
  }

  const now = Date.now();
  const lastTrackedAt = strictModeDedupWindowByKey.get(dedupKey);

  strictModeDedupWindowByKey.set(dedupKey, now);

  return (
    typeof lastTrackedAt === 'number' &&
    now - lastTrackedAt < STRICT_MODE_DUPLICATE_WINDOW_MS
  );
}

function publishGtagEvent(name, payload) {
  if (typeof window === 'undefined') {
    return;
  }

  ensureGtagRuntime();

  if (typeof window.gtag !== 'function') {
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

/** @param {{ userId?: string | null, plan?: string }} context */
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

  if (!canTrackAnalytics()) {
    return null;
  }

  const cleanedPayload = cleanAnalyticsValue(payload) || {};

  if (shouldSuppressImmediateDuplicateEvent(name, cleanedPayload)) {
    return null;
  }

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
