import { runtimeConfig } from '../config/runtimeConfig';

const SENTRY_BUNDLE_URL = 'https://browser.sentry-cdn.com/10.22.0/bundle.min.js';
const SENTRY_SCRIPT_ID = 'fitmacros-sentry-browser-bundle';

let sentryEnabled = false;
let sentryInitAttempted = false;
let sentryLoaderPromise = null;

function isBrowser() {
  return typeof window !== 'undefined' && typeof document !== 'undefined';
}

function getSentryGlobal() {
  return isBrowser() ? window.Sentry || null : null;
}

export function isSentryConfigured() {
  return Boolean(String(runtimeConfig.observability.sentryDsn || '').trim());
}

export function isSentryEnabled() {
  return sentryEnabled;
}

function loadSentryBundle() {
  if (!isBrowser()) {
    return Promise.resolve(null);
  }

  const existingSentry = getSentryGlobal();

  if (existingSentry) {
    return Promise.resolve(existingSentry);
  }

  if (sentryLoaderPromise) {
    return sentryLoaderPromise;
  }

  sentryLoaderPromise = new Promise((resolve) => {
    const existingScript = document.getElementById(SENTRY_SCRIPT_ID);

    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(getSentryGlobal()), {
        once: true,
      });
      existingScript.addEventListener('error', () => resolve(null), {
        once: true,
      });
      return;
    }

    const script = document.createElement('script');
    script.id = SENTRY_SCRIPT_ID;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = SENTRY_BUNDLE_URL;
    script.addEventListener('load', () => resolve(getSentryGlobal()), {
      once: true,
    });
    script.addEventListener('error', () => resolve(null), {
      once: true,
    });
    document.head.appendChild(script);
  }).finally(() => {
    sentryLoaderPromise = null;
  });

  return sentryLoaderPromise;
}

export async function initSentryObservability() {
  if (!isBrowser() || !isSentryConfigured()) {
    return false;
  }

  if (sentryEnabled) {
    return true;
  }

  const Sentry = await loadSentryBundle();

  if (!Sentry || sentryInitAttempted) {
    return sentryEnabled;
  }

  try {
    Sentry.init({
      dsn: runtimeConfig.observability.sentryDsn,
      environment: runtimeConfig.app.env,
      release: runtimeConfig.app.version,
      enabled: true,
      tracesSampleRate: 0,
    });
    sentryEnabled = true;
    sentryInitAttempted = true;
    return true;
  } catch {
    sentryEnabled = false;
    sentryInitAttempted = true;
    return false;
  }
}

export function captureObservabilityRecord(record) {
  const Sentry = getSentryGlobal();

  if (!sentryEnabled || !Sentry || !record) {
    return false;
  }

  if (record.type === 'error') {
    const payload = record.payload || {};
    const nextError = new Error(payload.message || 'FitMacros error');
    nextError.name = payload.name || 'Error';

    if (payload.stack) {
      nextError.stack = payload.stack;
    }

    Sentry.withScope((scope) => {
      const context = record.context || {};
      scope.setTag('observability_type', record.type || 'unknown');
      scope.setTag('area', context.area || 'unknown');
      scope.setTag('action', context.action || 'unknown');
      scope.setContext('fitmacros_observability_record', {
        payload,
        context,
        recordedAt: record.recordedAt || null,
      });
      Sentry.captureException(nextError);
    });

    return true;
  }

  if (typeof Sentry.addBreadcrumb === 'function') {
    Sentry.addBreadcrumb({
      category: record.type || 'observability',
      level: 'info',
      message: record.payload?.name || record.type || 'observability',
      data: {
        payload: record.payload || {},
        context: record.context || {},
        recordedAt: record.recordedAt || null,
      },
    });
    return true;
  }

  return false;
}
