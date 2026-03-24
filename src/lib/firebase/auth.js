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
const AUTH_STATE_RESTORE_TIMEOUT_MS = 5000;

function sleep(milliseconds) {
  return new Promise((resolve) => {
    globalThis.setTimeout(resolve, milliseconds);
  });
}

async function waitForAuthStateReady(timeoutMs = AUTH_STATE_RESTORE_TIMEOUT_MS) {
  if (typeof auth?.authStateReady === 'function') {
    await Promise.race([
      auth.authStateReady(),
      sleep(timeoutMs),
    ]);
    return;
  }

  await new Promise((resolve) => {
    let resolved = false;

    const finish = () => {
      if (resolved) {
        return;
      }

      resolved = true;
      resolve();
    };

    const unsubscribe = onAuthStateChanged(auth, () => {
      unsubscribe();
      finish();
    });

    globalThis.setTimeout(() => {
      unsubscribe();
      finish();
    }, timeoutMs);
  });
}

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
    await waitForAuthStateReady();
    const credential = await getRedirectResult(auth);
    await waitForAuthStateReady();

    const restoredUser = credential?.user || auth.currentUser || null;

    if (!credential && !hadPendingRedirect && !restoredUser) {
      return null;
    }

    clearPendingGoogleRedirect();

    if (!restoredUser) {
      return {
        mode: 'redirect',
        credential: null,
        user: null,
        hadPendingRedirect,
        completedWithoutUser: hadPendingRedirect,
      };
    }

    return {
      mode: credential ? 'redirect' : 'redirect-restored',
      credential: credential || null,
      user: restoredUser,
      hadPendingRedirect,
      completedWithoutUser: false,
      restoredFromPersistedSession: !credential && Boolean(auth.currentUser),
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
