import { readClientEnvironment } from '../../runtime/config/clientEnvironment';

const REQUIRED_FIREBASE_ENV_KEYS = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
];

export const TRACKED_RUNTIME_ENV_KEYS = [
  'VITE_APP_ENV',
  'VITE_APP_VERSION',
  ...REQUIRED_FIREBASE_ENV_KEYS,
  'VITE_FIREBASE_USE_EMULATORS',
  'VITE_FIREBASE_EMULATOR_HOST',
  'VITE_FIREBASE_AUTH_EMULATOR_PORT',
  'VITE_FIRESTORE_EMULATOR_PORT',
  'VITE_FIREBASE_LOG_LEVEL',
  'VITE_FIREBASE_FUNCTIONS_REGION',
  'VITE_FIREBASE_FUNCTIONS_EMULATOR_PORT',
  'VITE_FIREBASE_EMAIL_LINK_DOMAIN',
  'VITE_ENABLE_CLIENT_PREVIEW_BILLING',
  'VITE_ANALYTICS_DEBUG',
  'VITE_SENTRY_DSN',
  'VITE_OBSERVABILITY_INGEST_URL',
];

const APP_ENV_VALUES = ['development', 'staging', 'production'];
const LOG_LEVEL_VALUES = ['debug', 'silent'];
const PLACEHOLDER_ENV_VALUES = new Set([
  'your-public-api-key',
  'your-project.firebaseapp.com',
  'your-project-id',
  'your-project.firebasestorage.app',
  '1234567890',
  '1:1234567890:web:example',
]);

function normalizeText(value, fallback = '') {
  return String(value ?? fallback).trim();
}

function normalizeBoolean(value, fallback = false) {
  if (typeof value === 'boolean') {
    return value;
  }

  const normalizedValue = normalizeText(value).toLowerCase();

  if (['1', 'true', 'yes', 'on'].includes(normalizedValue)) {
    return true;
  }

  if (['0', 'false', 'no', 'off'].includes(normalizedValue)) {
    return false;
  }

  return fallback;
}

function normalizeInteger(value, fallback) {
  const parsed = Number.parseInt(String(value ?? ''), 10);

  if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 65535) {
    return fallback;
  }

  return parsed;
}

function normalizeAppEnv(value) {
  const normalizedValue = normalizeText(value, 'development').toLowerCase();
  return APP_ENV_VALUES.includes(normalizedValue)
    ? normalizedValue
    : 'development';
}

function normalizeLogLevel(value) {
  const normalizedValue = normalizeText(value, 'silent').toLowerCase();
  return LOG_LEVEL_VALUES.includes(normalizedValue)
    ? normalizedValue
    : 'silent';
}

function getMissingFirebaseConfigKeys(env) {
  return REQUIRED_FIREBASE_ENV_KEYS.filter((key) => !normalizeText(env[key]));
}

function getPlaceholderFirebaseConfigKeys(env) {
  return REQUIRED_FIREBASE_ENV_KEYS.filter((key) =>
    PLACEHOLDER_ENV_VALUES.has(normalizeText(env[key]))
  );
}

function resolveClientPreviewBilling(value, appEnv) {
  const requested = normalizeBoolean(value, appEnv !== 'production');

  return {
    requested,
    enabled: appEnv === 'production' ? false : requested,
  };
}

function readBrowserHostname(environment = globalThis) {
  return normalizeText(
    environment?.window?.location?.hostname || environment?.location?.hostname
  ).toLowerCase();
}

function readBrowserUserAgent(environment = globalThis) {
  return normalizeText(
    environment?.window?.navigator?.userAgent || environment?.navigator?.userAgent
  ).toLowerCase();
}

function isFitmacrosAppHostname(hostname) {
  return hostname === 'fitmacros.app' || hostname.endsWith('.fitmacros.app');
}

function isStandaloneDisplayMode(environment = globalThis) {
  const rootWindow = environment?.window || null;
  const navigatorObject = rootWindow?.navigator || environment?.navigator || null;

  if (navigatorObject?.standalone === true) {
    return true;
  }

  if (typeof rootWindow?.matchMedia === 'function') {
    return Boolean(rootWindow.matchMedia('(display-mode: standalone)').matches);
  }

  if (typeof environment?.matchMedia === 'function') {
    return Boolean(environment.matchMedia('(display-mode: standalone)').matches);
  }

  return false;
}

function isLikelySafariBrowser(environment = globalThis) {
  const userAgent = readBrowserUserAgent(environment);

  return Boolean(
    userAgent &&
      /safari/.test(userAgent) &&
      !/chrome|chromium|crios|fxios|firefox|edg|opr|opera/.test(userAgent)
  );
}

function shouldUseSameSiteFirebaseAuthDomain() {
  // Google sign-in is popup-first in the current web/PWA implementation, so
  // standard browser and installed PWA sessions should keep the configured
  // Firebase helper domain instead of switching authDomain to the app host.
  // Native Capacitor auth must be handled in a separate approved phase.
  return false;
}

export function resolveFirebaseAuthDomain(env, environment = globalThis) {
  const configuredAuthDomain = normalizeText(
    env.VITE_FIREBASE_AUTH_DOMAIN
  ).toLowerCase();
  const browserHostname = readBrowserHostname(environment);

  // Keep the default Firebase helper domain for popup-first Google sign-in.
  // That path is the most stable option for browser and installed PWA sessions
  // and avoids routing helper traffic through the app service worker or Vercel
  // auth-helper rewrite. Preview/local hosts also stay on the configured
  // Firebase helper domain because temporary domains may not be authorized
  // OAuth redirects.
  if (
    isFitmacrosAppHostname(browserHostname) &&
    shouldUseSameSiteFirebaseAuthDomain(environment)
  ) {
    return browserHostname;
  }

  return configuredAuthDomain;
}

function buildFirebasePublicConfig(env, environment = globalThis) {
  return {
    apiKey: normalizeText(env.VITE_FIREBASE_API_KEY),
    authDomain: resolveFirebaseAuthDomain(env, environment),
    projectId: normalizeText(env.VITE_FIREBASE_PROJECT_ID),
    storageBucket: normalizeText(env.VITE_FIREBASE_STORAGE_BUCKET),
    messagingSenderId: normalizeText(env.VITE_FIREBASE_MESSAGING_SENDER_ID),
    appId: normalizeText(env.VITE_FIREBASE_APP_ID),
  };
}

export function buildRuntimeConfig(env = readClientEnvironment(), environment = globalThis) {
  const appEnv = normalizeAppEnv(env.VITE_APP_ENV);
  const missingFirebaseConfigKeys = getMissingFirebaseConfigKeys(env);
  const placeholderFirebaseConfigKeys = getPlaceholderFirebaseConfigKeys(env);
  const useEmulators = normalizeBoolean(env.VITE_FIREBASE_USE_EMULATORS);
  const clientPreviewBilling = resolveClientPreviewBilling(
    env.VITE_ENABLE_CLIENT_PREVIEW_BILLING,
    appEnv
  );

  return {
    app: {
      env: appEnv,
      isDevelopment: appEnv === 'development',
      isStaging: appEnv === 'staging',
      isProduction: appEnv === 'production',
      version: normalizeText(env.VITE_APP_VERSION, 'dev'),
    },
    firebase: {
      config: buildFirebasePublicConfig(env, environment),
      useEmulators,
      emulatorHost: normalizeText(env.VITE_FIREBASE_EMULATOR_HOST, '127.0.0.1'),
      authEmulatorPort: normalizeInteger(
        env.VITE_FIREBASE_AUTH_EMULATOR_PORT,
        9099
      ),
      firestoreEmulatorPort: normalizeInteger(
        env.VITE_FIRESTORE_EMULATOR_PORT,
        8080
      ),
      functionsRegion: normalizeText(
        env.VITE_FIREBASE_FUNCTIONS_REGION,
        'us-central1'
      ),
      functionsEmulatorPort: normalizeInteger(
        env.VITE_FIREBASE_FUNCTIONS_EMULATOR_PORT,
        5001
      ),
      logLevel: normalizeLogLevel(env.VITE_FIREBASE_LOG_LEVEL),
      emailLinkDomain: normalizeText(env.VITE_FIREBASE_EMAIL_LINK_DOMAIN),
      missingConfigKeys: missingFirebaseConfigKeys,
      placeholderConfigKeys: placeholderFirebaseConfigKeys,
    },
    billing: {
      allowClientPreviewBilling: clientPreviewBilling.enabled,
      requestedClientPreviewBilling: clientPreviewBilling.requested,
    },
    observability: {
      analyticsDebug: normalizeBoolean(env.VITE_ANALYTICS_DEBUG),
      sentryDsn: normalizeText(env.VITE_SENTRY_DSN),
      ingestUrl: normalizeText(env.VITE_OBSERVABILITY_INGEST_URL),
    },
  };
}

export const runtimeConfig = buildRuntimeConfig();

export function getRuntimeConfigIssues(config = runtimeConfig) {
  const issues = [];

  if (config.firebase.missingConfigKeys.length) {
    issues.push(
      `Missing Firebase environment variables: ${config.firebase.missingConfigKeys.join(
        ', '
      )}`
    );
  }

  if (
    (config.app.isStaging || config.app.isProduction) &&
    config.firebase.placeholderConfigKeys.length
  ) {
    issues.push(
      `Placeholder Firebase environment variables are not allowed in ${
        config.app.env
      }: ${config.firebase.placeholderConfigKeys.join(', ')}`
    );
  }

  if (config.app.isProduction && config.firebase.useEmulators) {
    issues.push('Firebase emulators must not be enabled in production.');
  }

  if (config.app.isProduction && config.billing.requestedClientPreviewBilling) {
    issues.push(
      'Client preview billing must be disabled in production until backend entitlements are live.'
    );
  }

  if (
    config.app.isProduction &&
    normalizeText(config.app.version, 'dev').toLowerCase() === 'dev'
  ) {
    issues.push(
      'Production builds must not use the default app version value of "dev".'
    );
  }

  if (
    config.app.isProduction &&
    !normalizeText(config.observability?.sentryDsn) &&
    !normalizeText(config.observability?.ingestUrl)
  ) {
    issues.push(
      'Production builds must configure either VITE_SENTRY_DSN or VITE_OBSERVABILITY_INGEST_URL.'
    );
  }

  return issues;
}

export function assertRuntimeConfig(config = runtimeConfig) {
  const issues = getRuntimeConfigIssues(config);

  if (issues.length) {
    throw new Error(`Runtime configuration error. ${issues.join(' ')}`);
  }

  return config;
}

// FILE: /src/lib/config/runtimeConfig.js
