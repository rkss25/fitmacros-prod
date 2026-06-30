import {
  FacebookAuthProvider,
  GoogleAuthProvider,
  browserPopupRedirectResolver,
  getRedirectResult,
  isSignInWithEmailLink,
  onAuthStateChanged,
  signInWithEmailLink,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth';
import { auth, appRuntimeConfig } from './client';
import { getIsCapacitorNativeContext, getIsPwaContext } from '../pwa/isPwaContext';
import { signInWithNativeGoogle, signOutNativeGoogle } from './nativeGoogleAuth';
import {
  clearPendingGoogleRedirect,
  getGoogleSignInInteractionMode,
  hasPendingGoogleRedirect,
  markPendingGoogleRedirect,
  shouldRetryGoogleSignInWithRedirect,
} from './googleAuthFlow';

const googleProvider = new GoogleAuthProvider();
const facebookProvider = new FacebookAuthProvider();

googleProvider.setCustomParameters({
  prompt: 'select_account',
});

facebookProvider.addScope('email');

const AUTH_STATE_READY_TIMEOUT_MS = 4000;
const EMAIL_LINK_PENDING_EMAIL_KEY = 'fitmacros.auth.emailLink.pendingEmail';


function getCurrentHref() {
  return typeof globalThis.location?.href === 'string' ? globalThis.location.href : '';
}

function buildLoginReturnUrl(origin, source = '') {
  const url = new URL('/login', origin);

  if (source) {
    url.searchParams.set('source', source);
  }

  return url.toString();
}

function getEmailLinkReturnUrl() {
  if (getIsCapacitorNativeContext()) {
    return buildLoginReturnUrl('https://fitmacros.app', 'native_email_link');
  }

  if (typeof globalThis.location?.origin !== 'string') {
    return buildLoginReturnUrl('https://fitmacros.app');
  }

  try {
    const source = getIsPwaContext() ? 'pwa_email_link' : '';
    const returnUrl = buildLoginReturnUrl(globalThis.location.origin, source);
    const url = new URL(returnUrl);

    if (url.protocol !== 'https:') {
      return buildLoginReturnUrl('https://fitmacros.app', source);
    }

    return url.toString();
  } catch {
    return buildLoginReturnUrl('https://fitmacros.app');
  }
}

function getFunctionsHttpUrl(functionName) {
  const { firebase } = appRuntimeConfig;
  const region = firebase.functionsRegion || 'us-central1';
  const projectId = firebase.config.projectId;

  if (firebase.useEmulators) {
    return `http://${firebase.emulatorHost}:${firebase.functionsEmulatorPort}/${projectId}/${region}/${functionName}`;
  }

  return `https://${region}-${projectId}.cloudfunctions.net/${functionName}`;
}

async function requestResendEmailSignInLink(email) {
  const response = await fetch(getFunctionsHttpUrl('requestEmailSignInLink'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email,
      continueUrl: getEmailLinkReturnUrl(),
    }),
  });
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(String(payload?.error || 'Unable to send the email sign-in link right now.'));
    error.code = String(payload?.code || (response.status === 429 ? 'rate_limit_exceeded' : '')).trim();
    error.retryAfterSeconds = Number(payload?.retryAfterSeconds || 0) || 0;
    error.retryAfterMs = Number(payload?.retryAfterMs || 0) || error.retryAfterSeconds * 1000;
    throw error;
  }

  return payload;
}

function persistPendingEmailLinkEmail(email) {
  try {
    globalThis.localStorage?.setItem(EMAIL_LINK_PENDING_EMAIL_KEY, email);
  } catch {
    // Ignore storage failures. The user can re-enter the same email to complete sign-in.
  }
}

function readPendingEmailLinkEmail() {
  try {
    return globalThis.localStorage?.getItem(EMAIL_LINK_PENDING_EMAIL_KEY) || '';
  } catch {
    return '';
  }
}

function clearPendingEmailLinkEmail() {
  try {
    globalThis.localStorage?.removeItem(EMAIL_LINK_PENDING_EMAIL_KEY);
  } catch {
    // Ignore storage failures.
  }
}

function clearEmailLinkUrlFromAddressBar(link) {
  if (typeof globalThis.history?.replaceState !== 'function') {
    return;
  }

  try {
    const url = new URL(link || getCurrentHref());
    globalThis.history.replaceState(globalThis.history.state, '', url.pathname || '/login');
  } catch {
    // Ignore URL cleanup failures; authentication is already complete.
  }
}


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


export function isCurrentEmailSignInLink(link = getCurrentHref()) {
  return Boolean(link && isSignInWithEmailLink(auth, link));
}

export function getPendingEmailLinkEmail() {
  return readPendingEmailLinkEmail();
}

export async function sendEmailSignInLink(email) {
  const normalizedEmail = String(email || '').trim();

  await requestResendEmailSignInLink(normalizedEmail);

  persistPendingEmailLinkEmail(normalizedEmail);

  return {
    mode: 'email_link',
    email: normalizedEmail,
  };
}

export async function completeEmailLinkSignIn(email, link = getCurrentHref()) {
  const normalizedEmail = String(email || '').trim();
  const credential = await signInWithEmailLink(auth, normalizedEmail, link);

  clearPendingEmailLinkEmail();
  clearEmailLinkUrlFromAddressBar(link);

  return {
    mode: 'email_link',
    credential,
    user: credential?.user || null,
    email: normalizedEmail,
  };
}

export async function completePendingEmailLinkSignIn(link = getCurrentHref()) {
  if (!isCurrentEmailSignInLink(link)) {
    return null;
  }

  const email = readPendingEmailLinkEmail();

  if (!email) {
    return {
      mode: 'email_link',
      needsEmail: true,
    };
  }

  return completeEmailLinkSignIn(email, link);
}

export function getPreferredGoogleSignInMethod() {
  if (getIsCapacitorNativeContext()) {
    return 'native';
  }

  return getGoogleSignInInteractionMode();
}

export async function signInWithGoogle() {
  if (getIsCapacitorNativeContext()) {
    clearPendingGoogleRedirect();
    return signInWithNativeGoogle();
  }

  const preferredMethod = getGoogleSignInInteractionMode();

  if (preferredMethod === 'redirect') {
    markPendingGoogleRedirect();
    await signInWithRedirect(auth, googleProvider, browserPopupRedirectResolver);

    return {
      mode: 'redirect',
      credential: null,
      user: null,
    };
  }

  try {
    const credential = await signInWithPopup(auth, googleProvider, browserPopupRedirectResolver);
    clearPendingGoogleRedirect();

    return {
      mode: 'popup',
      credential,
      user: credential?.user || null,
    };
  } catch (error) {
    if (shouldRetryGoogleSignInWithRedirect(error)) {
      markPendingGoogleRedirect();
      await signInWithRedirect(auth, googleProvider, browserPopupRedirectResolver);

      return {
        mode: 'redirect',
        credential: null,
        user: null,
        fallbackFromPopup: true,
      };
    }

    throw error;
  }
}

export async function signInWithFacebook() {
  const credential = await signInWithPopup(auth, facebookProvider, browserPopupRedirectResolver);

  return {
    mode: 'popup',
    credential,
    user: credential?.user || null,
  };
}

export async function resolveGoogleRedirectSignInResult() {
  const hadPendingRedirect = hasPendingGoogleRedirect();

  await waitForAuthStateRestoration();

  try {
    const credential = await getRedirectResult(auth, browserPopupRedirectResolver);

    await waitForAuthStateRestoration();

    const resolvedUser = credential?.user || auth.currentUser || null;

    if (!resolvedUser && hadPendingRedirect) {
      clearPendingGoogleRedirect();

      return {
        mode: 'redirect',
        credential: credential || null,
        user: null,
        hadPendingRedirect: true,
        completedWithoutUser: true,
      };
    }

    if (!resolvedUser && !hadPendingRedirect) {
      return null;
    }

    clearPendingGoogleRedirect();

    return {
      mode: 'redirect',
      credential: credential || null,
      user: resolvedUser,
      hadPendingRedirect,
      completedWithoutUser: false,
    };
  } catch (error) {
    clearPendingGoogleRedirect();
    throw error;
  }
}

export function observeAuthState(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function signOutUser() {
  clearPendingGoogleRedirect();

  try {
    await signOut(auth);
    await signOutNativeGoogle();
  } finally {
    clearPendingGoogleRedirect();
  }
}

// FILE: /src/lib/firebase/auth.js
