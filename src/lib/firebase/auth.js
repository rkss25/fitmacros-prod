import {
  FacebookAuthProvider,
  GoogleAuthProvider,
  getRedirectResult,
  isSignInWithEmailLink,
  onAuthStateChanged,
  sendSignInLinkToEmail,
  signInWithEmailLink,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth';
import { auth } from './client';
import {
  clearPendingGoogleRedirect,
  getGoogleSignInInteractionMode,
  hasPendingGoogleRedirect,
  markPendingGoogleRedirect,
  shouldRetryGoogleSignInWithRedirect,
} from './googleAuthFlow';

const googleProvider = new GoogleAuthProvider();
const facebookProvider = new FacebookAuthProvider();

const EMAIL_SIGN_IN_STORAGE_KEY = 'fitmacros.emailSignInAddress';
const FACEBOOK_REDIRECT_PENDING_STORAGE_KEY = 'fitmacros.facebookAuthRedirectPending';

googleProvider.setCustomParameters({
  prompt: 'select_account',
});

facebookProvider.setCustomParameters({
  display: 'popup',
});

const AUTH_STATE_READY_TIMEOUT_MS = 4000;

function waitForMilliseconds(durationMs) {
  return new Promise((resolve) => {
    globalThis.setTimeout(resolve, durationMs);
  });
}

async function waitForAuthStateRestoration() {
  if (typeof auth?.authStateReady !== 'function') {
    return;
  }

  try {
    await Promise.race([
      auth.authStateReady(),
      waitForMilliseconds(AUTH_STATE_READY_TIMEOUT_MS),
    ]);
  } catch {
    // Ignore auth-state-ready failures and continue with the best available state.
  }
}

function getGlobalWindow(environment = globalThis) {
  return environment?.window || null;
}

function getStorage(environment = globalThis, storageName = 'localStorage') {
  const rootWindow = getGlobalWindow(environment);

  return rootWindow?.[storageName] || environment?.[storageName] || null;
}

function getRedirectStateStores(environment = globalThis) {
  return [
    getStorage(environment, 'sessionStorage'),
    getStorage(environment, 'localStorage'),
  ].filter(Boolean);
}

function setStorageItem(storage, key, value) {
  try {
    storage?.setItem?.(key, value);
  } catch {
    // Ignore storage write failures so auth can still continue.
  }
}

function getStorageItem(storage, key) {
  try {
    return storage?.getItem?.(key) || '';
  } catch {
    return '';
  }
}

function removeStorageItem(storage, key) {
  try {
    storage?.removeItem?.(key);
  } catch {
    // Ignore storage cleanup failures so auth state is not blocked.
  }
}

function markPendingFacebookRedirect(environment = globalThis) {
  for (const storage of getRedirectStateStores(environment)) {
    setStorageItem(storage, FACEBOOK_REDIRECT_PENDING_STORAGE_KEY, '1');
  }
}

function hasPendingFacebookRedirect(environment = globalThis) {
  return getRedirectStateStores(environment).some((storage) => (
    getStorageItem(storage, FACEBOOK_REDIRECT_PENDING_STORAGE_KEY) === '1'
  ));
}

function clearPendingFacebookRedirect(environment = globalThis) {
  for (const storage of getRedirectStateStores(environment)) {
    removeStorageItem(storage, FACEBOOK_REDIRECT_PENDING_STORAGE_KEY);
  }
}

function normalizeEmailAddress(email) {
  return String(email || '').trim().toLowerCase();
}

function getCurrentLoginUrl(environment = globalThis) {
  const rootWindow = getGlobalWindow(environment);
  const origin = rootWindow?.location?.origin || environment?.location?.origin || '';

  if (!origin) {
    return 'https://fitmacros.app/login';
  }

  return `${origin}/login`;
}

function getEmailActionCodeSettings(environment = globalThis) {
  return {
    url: getCurrentLoginUrl(environment),
    handleCodeInApp: true,
  };
}

function storePendingEmailSignInAddress(email, environment = globalThis) {
  const normalizedEmail = normalizeEmailAddress(email);

  if (!normalizedEmail) {
    return;
  }

  setStorageItem(getStorage(environment, 'localStorage'), EMAIL_SIGN_IN_STORAGE_KEY, normalizedEmail);
}

export function getPendingEmailSignInAddress(environment = globalThis) {
  return normalizeEmailAddress(
    getStorageItem(getStorage(environment, 'localStorage'), EMAIL_SIGN_IN_STORAGE_KEY)
  );
}

export function clearPendingEmailSignInAddress(environment = globalThis) {
  removeStorageItem(getStorage(environment, 'localStorage'), EMAIL_SIGN_IN_STORAGE_KEY);
}

export function isEmailSignInLinkInCurrentUrl(environment = globalThis) {
  const rootWindow = getGlobalWindow(environment);
  const href = rootWindow?.location?.href || environment?.location?.href || '';

  if (!href) {
    return false;
  }

  return isSignInWithEmailLink(auth, href);
}

export function getPreferredGoogleSignInMethod() {
  return getGoogleSignInInteractionMode();
}

export async function signInWithGoogle() {
  const preferredMethod = getGoogleSignInInteractionMode();

  if (preferredMethod === 'redirect') {
    markPendingGoogleRedirect();
    await signInWithRedirect(auth, googleProvider);

    return {
      mode: 'redirect',
      credential: null,
      user: null,
      provider: 'google',
    };
  }

  try {
    const credential = await signInWithPopup(auth, googleProvider);
    clearPendingGoogleRedirect();

    return {
      mode: 'popup',
      credential,
      user: credential?.user || null,
      provider: 'google',
    };
  } catch (error) {
    if (shouldRetryGoogleSignInWithRedirect(error)) {
      markPendingGoogleRedirect();
      await signInWithRedirect(auth, googleProvider);

      return {
        mode: 'redirect',
        credential: null,
        user: null,
        fallbackFromPopup: true,
        provider: 'google',
      };
    }

    throw error;
  }
}

export async function signInWithFacebook() {
  try {
    const credential = await signInWithPopup(auth, facebookProvider);
    clearPendingFacebookRedirect();

    return {
      mode: 'popup',
      credential,
      user: credential?.user || null,
      provider: 'facebook',
    };
  } catch (error) {
    if (shouldRetryGoogleSignInWithRedirect(error)) {
      markPendingFacebookRedirect();
      await signInWithRedirect(auth, facebookProvider);

      return {
        mode: 'redirect',
        credential: null,
        user: null,
        fallbackFromPopup: true,
        provider: 'facebook',
      };
    }

    throw error;
  }
}

export async function sendEmailSignInLink(email, environment = globalThis) {
  const normalizedEmail = normalizeEmailAddress(email);

  if (!normalizedEmail) {
    throw new Error('Email address is required to send a sign-in link.');
  }

  await sendSignInLinkToEmail(
    auth,
    normalizedEmail,
    getEmailActionCodeSettings(environment)
  );
  storePendingEmailSignInAddress(normalizedEmail, environment);

  return {
    email: normalizedEmail,
  };
}

export async function completeEmailSignInLink(email, environment = globalThis) {
  const rootWindow = getGlobalWindow(environment);
  const href = rootWindow?.location?.href || environment?.location?.href || '';

  if (!href || !isSignInWithEmailLink(auth, href)) {
    return null;
  }

  const normalizedEmail = normalizeEmailAddress(
    email || getPendingEmailSignInAddress(environment)
  );

  if (!normalizedEmail) {
    return {
      mode: 'email_link',
      requiresEmail: true,
      credential: null,
      user: null,
      provider: 'email',
    };
  }

  const credential = await signInWithEmailLink(auth, normalizedEmail, href);
  clearPendingEmailSignInAddress(environment);

  return {
    mode: 'email_link',
    requiresEmail: false,
    credential,
    user: credential?.user || null,
    provider: 'email',
  };
}

export async function resolveGoogleRedirectSignInResult() {
  const hadPendingGoogleRedirect = hasPendingGoogleRedirect();
  const hadPendingFacebookRedirect = hasPendingFacebookRedirect();
  const hadPendingRedirect = hadPendingGoogleRedirect || hadPendingFacebookRedirect;
  const provider = hadPendingFacebookRedirect ? 'facebook' : 'google';

  await waitForAuthStateRestoration();

  try {
    const credential = await getRedirectResult(auth);

    await waitForAuthStateRestoration();

    const resolvedUser = credential?.user || auth.currentUser || null;

    if (!resolvedUser && hadPendingRedirect) {
      clearPendingGoogleRedirect();
      clearPendingFacebookRedirect();

      return {
        mode: 'redirect',
        credential: credential || null,
        user: null,
        provider,
        hadPendingRedirect: true,
        completedWithoutUser: true,
      };
    }

    if (!resolvedUser && !hadPendingRedirect) {
      return null;
    }

    clearPendingGoogleRedirect();
    clearPendingFacebookRedirect();

    return {
      mode: 'redirect',
      credential: credential || null,
      user: resolvedUser,
      provider,
      hadPendingRedirect,
      completedWithoutUser: false,
    };
  } catch (error) {
    clearPendingGoogleRedirect();
    clearPendingFacebookRedirect();
    throw error;
  }
}

export function observeAuthState(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function signOutUser() {
  clearPendingGoogleRedirect();
  clearPendingFacebookRedirect();
  clearPendingEmailSignInAddress();

  try {
    await signOut(auth);
  } finally {
    clearPendingGoogleRedirect();
    clearPendingFacebookRedirect();
    clearPendingEmailSignInAddress();
  }
}

// FILE: /src/lib/firebase/auth.js
