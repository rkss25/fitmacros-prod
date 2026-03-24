import {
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

const provider = new GoogleAuthProvider();

export function getPreferredGoogleSignInMethod() {
  return getGoogleSignInInteractionMode();
}

export async function signInWithGoogle() {
  const preferredMethod = getGoogleSignInInteractionMode();

  if (preferredMethod === 'redirect') {
    markPendingGoogleRedirect();
    await signInWithRedirect(auth, provider);

    return {
      mode: 'redirect',
      credential: null,
      user: null,
    };
  }

  try {
    const credential = await signInWithPopup(auth, provider);
    clearPendingGoogleRedirect();

    return {
      mode: 'popup',
      credential,
      user: credential?.user || null,
    };
  } catch (error) {
    if (shouldRetryGoogleSignInWithRedirect(error)) {
      markPendingGoogleRedirect();
      await signInWithRedirect(auth, provider);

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

export async function resolveGoogleRedirectSignInResult() {
  const hadPendingRedirect = hasPendingGoogleRedirect();

  try {
    const credential = await getRedirectResult(auth);

    if (!credential && hadPendingRedirect) {
      clearPendingGoogleRedirect();

      return {
        mode: 'redirect',
        credential: null,
        user: null,
        hadPendingRedirect: true,
        completedWithoutUser: true,
      };
    }

    if (!credential && !hadPendingRedirect) {
      return null;
    }

    clearPendingGoogleRedirect();

    return {
      mode: 'redirect',
      credential: credential || null,
      user: credential?.user || null,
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

export function signOutUser() {
  return signOut(auth);
}

// FILE: /src/lib/firebase/auth.js
