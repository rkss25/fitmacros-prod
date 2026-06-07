const INSTALL_DISMISSED_KEY = 'fitmacros.pwaInstallDismissedAt';
const INSTALL_ACCEPTED_KEY = 'fitmacros.pwaInstallAcceptedAt';
const INSTALL_SURFACE_SHOWN_KEY = 'fitmacros.pwaInstallSurfaceShownAt';
const INSTALL_SURFACE_COUNT_KEY = 'fitmacros.pwaInstallSurfaceShownCount';
const INSTALL_LAST_SURFACE_KEY = 'fitmacros.pwaInstallLastSurface';
const INSTALL_LAST_OUTCOME_KEY = 'fitmacros.pwaInstallLastOutcome';
const INSTALL_LAST_OUTCOME_AT_KEY = 'fitmacros.pwaInstallLastOutcomeAt';
const INSTALL_DISMISS_TTL_MS = 1000 * 60 * 60 * 24 * 14;

function getWindow(environment = globalThis) {
  return environment?.window || (typeof window !== 'undefined' ? window : null);
}

function getNavigator(environment = globalThis) {
  return environment?.navigator || (typeof navigator !== 'undefined' ? navigator : null);
}

function getLocalStorage(environment = globalThis) {
  const rootWindow = getWindow(environment);
  return rootWindow?.localStorage || environment?.localStorage || null;
}

function readUserAgent(environment = globalThis) {
  return String(getNavigator(environment)?.userAgent || '').toLowerCase();
}

export function isStandalonePwa(environment = globalThis) {
  const rootWindow = getWindow(environment);
  const navigatorObject = getNavigator(environment);

  if (navigatorObject?.standalone === true) {
    return true;
  }

  if (typeof rootWindow?.matchMedia === 'function') {
    return Boolean(rootWindow.matchMedia('(display-mode: standalone)').matches);
  }

  return false;
}

export function isIosDevice(environment = globalThis) {
  return /iphone|ipad|ipod/.test(readUserAgent(environment));
}

export function isLikelySafari(environment = globalThis) {
  const userAgent = readUserAgent(environment);
  return /safari/.test(userAgent) && !/crios|fxios|edgios|chrome|chromium|android/.test(userAgent);
}

export function shouldShowIosInstallGuidance(environment = globalThis) {
  return isIosDevice(environment) && isLikelySafari(environment) && !isStandalonePwa(environment);
}

export function getConnectionProfile(environment = globalThis) {
  const connection = getNavigator(environment)?.connection || getNavigator(environment)?.mozConnection || getNavigator(environment)?.webkitConnection || null;
  const effectiveType = String(connection?.effectiveType || '').toLowerCase();
  const saveData = Boolean(connection?.saveData);
  const constrained = saveData || effectiveType === 'slow-2g' || effectiveType === '2g';
  const moderatelyConstrained = constrained || effectiveType === '3g';

  return {
    effectiveType,
    saveData,
    constrained,
    moderatelyConstrained,
  };
}

export function shouldRunPwaHeavyPreload(environment = globalThis) {
  return !getConnectionProfile(environment).moderatelyConstrained;
}

function readTimestamp(key, environment = globalThis) {
  try {
    const value = getLocalStorage(environment)?.getItem(key);
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeTimestamp(key, environment = globalThis) {
  try {
    getLocalStorage(environment)?.setItem(key, String(Date.now()));
  } catch {
    // Install UX state should never block the app.
  }
}

function writeStoredValue(key, value, environment = globalThis) {
  try {
    getLocalStorage(environment)?.setItem(key, String(value));
  } catch {
    // Install UX state should never block the app.
  }
}

function readStoredString(key, environment = globalThis) {
  try {
    return String(getLocalStorage(environment)?.getItem(key) || '');
  } catch {
    return '';
  }
}

function incrementStoredCount(key, environment = globalThis) {
  const current = Number(readStoredString(key, environment));
  const next = Number.isFinite(current) ? current + 1 : 1;
  writeStoredValue(key, next, environment);
  return next;
}

export function markPwaInstallDismissed(environment = globalThis) {
  writeTimestamp(INSTALL_DISMISSED_KEY, environment);
}

export function markPwaInstallAccepted(environment = globalThis) {
  writeTimestamp(INSTALL_ACCEPTED_KEY, environment);
}

export function isPwaInstallDismissed(environment = globalThis) {
  const dismissedAt = readTimestamp(INSTALL_DISMISSED_KEY, environment);
  if (!dismissedAt) return false;
  return Date.now() - dismissedAt < INSTALL_DISMISS_TTL_MS;
}

export function hasAcceptedPwaInstall(environment = globalThis) {
  return readTimestamp(INSTALL_ACCEPTED_KEY, environment) > 0;
}

export function recordPwaInstallSurfaceShown(surface = 'unknown', environment = globalThis) {
  const safeSurface = String(surface || 'unknown').trim() || 'unknown';
  writeTimestamp(INSTALL_SURFACE_SHOWN_KEY, environment);
  writeStoredValue(INSTALL_LAST_SURFACE_KEY, safeSurface, environment);
  incrementStoredCount(INSTALL_SURFACE_COUNT_KEY, environment);
}

export function recordPwaInstallOutcome(outcome = 'unknown', surface = '', environment = globalThis) {
  const safeOutcome = String(outcome || 'unknown').trim() || 'unknown';
  writeStoredValue(INSTALL_LAST_OUTCOME_KEY, safeOutcome, environment);
  writeTimestamp(INSTALL_LAST_OUTCOME_AT_KEY, environment);
  if (surface) {
    writeStoredValue(INSTALL_LAST_SURFACE_KEY, String(surface), environment);
  }
}

export function readPwaInstallMeasurement(environment = globalThis) {
  const surfaceShownCount = Number(readStoredString(INSTALL_SURFACE_COUNT_KEY, environment));

  return {
    surfaceShownAt: readTimestamp(INSTALL_SURFACE_SHOWN_KEY, environment),
    surfaceShownCount: Number.isFinite(surfaceShownCount) ? surfaceShownCount : 0,
    lastSurface: readStoredString(INSTALL_LAST_SURFACE_KEY, environment),
    lastOutcome: readStoredString(INSTALL_LAST_OUTCOME_KEY, environment),
    lastOutcomeAt: readTimestamp(INSTALL_LAST_OUTCOME_AT_KEY, environment),
    acceptedAt: readTimestamp(INSTALL_ACCEPTED_KEY, environment),
    dismissedAt: readTimestamp(INSTALL_DISMISSED_KEY, environment),
  };
}
