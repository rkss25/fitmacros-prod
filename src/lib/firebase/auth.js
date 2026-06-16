import {
  FacebookAuthProvider,
  GoogleAuthProvider,
  getRedirectResult,
  onAuthStateChanged,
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

googleProvider.setCustomParameters({
  prompt: 'select_account',
});

facebookProvider.addScope('email');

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
    };
  }

  try {
    const credential = await signInWithPopup(auth, googleProvider);
    clearPendingGoogleRedirect();

    return {
      mode: 'popup',
      credential,
      user: credential?.user || null,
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
      };
    }

    throw error;
  }
}

export async function signInWithFacebook() {
  const credential = await signInWithPopup(auth, facebookProvider);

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
    const credential = await getRedirectResult(auth);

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
  } finally {
    clearPendingGoogleRedirect();
  }
}

// FILE: /src/lib/firebase/auth.js
