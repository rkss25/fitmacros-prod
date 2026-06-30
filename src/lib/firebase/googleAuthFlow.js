import { getIsCapacitorNativeContext } from '../pwa/isPwaContext';

const GOOGLE_REDIRECT_PENDING_STORAGE_KEY =
  'fitmacros.googleAuthRedirectPending';

const POPUP_REDIRECT_FALLBACK_ERROR_CODES = new Set();

function getGlobalWindow(environment = globalThis) {
  return environment?.window || null;
}

function getGlobalNavigator(environment = globalThis) {
  return environment?.navigator || null;
}

function getGlobalSessionStorage(environment = globalThis) {
  const rootWindow = getGlobalWindow(environment);

  if (rootWindow?.sessionStorage) {
    return rootWindow.sessionStorage;
  }

  return environment?.sessionStorage || null;
}

function getGlobalLocalStorage(environment = globalThis) {
  const rootWindow = getGlobalWindow(environment);

  if (rootWindow?.localStorage) {
    return rootWindow.localStorage;
  }

  return environment?.localStorage || null;
}

function getRedirectStateStores(environment = globalThis) {
  return [
    getGlobalSessionStorage(environment),
    getGlobalLocalStorage(environment),
  ].filter(Boolean);
}

function readUserAgent(environment = globalThis) {
  const navigatorObject = getGlobalNavigator(environment);
  return String(navigatorObject?.userAgent || '').toLowerCase();
}

function readLocationHostname(environment = globalThis) {
  const rootWindow = getGlobalWindow(environment);

  return String(
    rootWindow?.location?.hostname || environment?.location?.hostname || ''
  ).toLowerCase();
}


export function isLocalDevelopmentPreviewHost(environment = globalThis) {
  const hostname = readLocationHostname(environment);

  if (!hostname) {
    return false;
  }

  return (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '[::1]' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.webcontainer.io')
  );
}

function isStandaloneDisplayMode(environment = globalThis) {
  const navigatorObject = getGlobalNavigator(environment);
  const rootWindow = getGlobalWindow(environment);

  if (navigatorObject?.standalone === true) {
    return true;
  }

  if (typeof rootWindow?.matchMedia === 'function') {
    return rootWindow.matchMedia('(display-mode: standalone)').matches;
  }

  return false;
}

export function isLikelyMobileDevice(environment = globalThis) {
  const userAgent = readUserAgent(environment);

  return Boolean(
    userAgent.match(
      /android|iphone|ipad|ipod|mobile|iemobile|blackberry|opera mini/
    )
  );
}

export function isLikelyEmbeddedWebView(environment = globalThis) {
  const userAgent = readUserAgent(environment);

  if (!userAgent) {
    return false;
  }

  const matchesKnownEmbeddedSignals =
    /; wv\)|\bwv\b|fbav|fban|instagram|line\//.test(userAgent) ||
    /gsa\//.test(userAgent) ||
    /micromessenger/.test(userAgent);

  const looksLikeIosWebView =
    /iphone|ipad|ipod/.test(userAgent) &&
    /applewebkit/.test(userAgent) &&
    !/safari/.test(userAgent);

  return matchesKnownEmbeddedSignals || looksLikeIosWebView;
}

export function isLikelyIosSafari(environment = globalThis) {
  const userAgent = readUserAgent(environment);

  return Boolean(
    /iphone|ipad|ipod/.test(userAgent) &&
      /safari/.test(userAgent) &&
      !/crios|fxios|edgios/.test(userAgent)
  );
}

export function isLikelyDesktopSafari(environment = globalThis) {
  const userAgent = readUserAgent(environment);

  return Boolean(
    /macintosh/.test(userAgent) &&
      /safari/.test(userAgent) &&
      !/chrome|chromium|crios|fxios|firefox|edg|opr|opera/.test(userAgent)
  );
}

export function isLikelyAndroidChromeMobile(environment = globalThis) {
  const userAgent = readUserAgent(environment);

  return Boolean(
    /android/.test(userAgent) &&
      /chrome/.test(userAgent) &&
      /mobile/.test(userAgent) &&
      !/; wv\)|\bwv\b/.test(userAgent) &&
      !/edga|opr|opera|samsungbrowser/.test(userAgent)
  );
}

export function isLikelyPopupFragileGoogleAuthBrowser(
  environment = globalThis
) {
  const userAgent = readUserAgent(environment);

  if (!userAgent) {
    return false;
  }

  return (
    isLikelyIosSafari(environment) ||
    isLikelyDesktopSafari(environment) ||
    isStandaloneDisplayMode(environment) ||
    isLikelyEmbeddedWebView(environment)
  );
}


export function shouldBlockGoogleAuthInCurrentBrowser(environment = globalThis) {
  if (isLocalDevelopmentPreviewHost(environment)) {
    return false;
  }

  if (getIsCapacitorNativeContext(environment)) {
    return false;
  }

  return isLikelyEmbeddedWebView(environment);
}

export function getBlockedGoogleAuthBrowserGuidance(environment = globalThis) {
  if (!shouldBlockGoogleAuthInCurrentBrowser(environment)) {
    return '';
  }

  const userAgent = readUserAgent(environment);

  if (/iphone|ipad|ipod/.test(userAgent)) {
    return 'Google sign-in is blocked inside this in-app browser. Open fitmacros in Safari to continue securely.';
  }

  if (/android/.test(userAgent)) {
    return 'Google sign-in is blocked inside this in-app browser. Open fitmacros in Chrome to continue securely.';
  }

  return 'Google sign-in is blocked inside this in-app browser. Open fitmacros in your device browser to continue securely.';
}

export function shouldPreferRedirectForGoogleAuth() {
  // Keep Google sign-in popup-first for web and installed PWA sessions.
  // The previous redirect-first handling for Safari/standalone PWA could
  // return to /login without a Firebase user and surface the confusing
  // "Google sign-in did not complete" warning. Capacitor native sessions
  // are routed to the dedicated native Google bridge before this web method is
  // used; other embedded/in-app WebViews remain blocked by browser guidance.
  return false;
}

export function getGoogleSignInInteractionMode() {
  return 'popup';
}

export function shouldRetryGoogleSignInWithRedirect(error) {
  const errorCode = String(error?.code || '').trim();
  return POPUP_REDIRECT_FALLBACK_ERROR_CODES.has(errorCode);
}

export function markPendingGoogleRedirect(environment = globalThis) {
  for (const storage of getRedirectStateStores(environment)) {
    try {
      storage.setItem(GOOGLE_REDIRECT_PENDING_STORAGE_KEY, '1');
    } catch {
      // Ignore storage write failures so auth can still continue.
    }
  }
}

export function hasPendingGoogleRedirect(environment = globalThis) {
  return getRedirectStateStores(environment).some((storage) => {
    try {
      return storage.getItem(GOOGLE_REDIRECT_PENDING_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
}

export function clearPendingGoogleRedirect(environment = globalThis) {
  for (const storage of getRedirectStateStores(environment)) {
    try {
      storage.removeItem(GOOGLE_REDIRECT_PENDING_STORAGE_KEY);
    } catch {
      // Ignore storage cleanup failures so auth state is not blocked.
    }
  }
}

// FILE: /src/lib/firebase/googleAuthFlow.js
