import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';

import { getIsCapacitorNativeContext } from '../pwa/isPwaContext';
import { auth } from './client';

const NATIVE_GOOGLE_PROVIDER_ID = 'google.com';
const NATIVE_GOOGLE_PROVIDER_TIMEOUT_MS = 120000;
const NATIVE_GOOGLE_FIREBASE_CREDENTIAL_TIMEOUT_MS = 45000;

function createNativeGoogleAuthError(code, message, cause = null) {
  const error = new Error(message);
  error.code = code;

  if (cause) {
    error.cause = cause;
  }

  return error;
}

function isNativeGoogleAuthError(error) {
  return String(error?.code || '').startsWith('auth/native-google');
}

function normalizeNativeGoogleError(error) {
  const rawCode = String(error?.code || '').trim();
  const rawMessage = String(error?.message || '').trim();

  if (/cancel/i.test(rawCode) || /cancel/i.test(rawMessage)) {
    return createNativeGoogleAuthError(
      'auth/native-google-cancelled',
      'Google sign-in was cancelled before it finished.',
      error
    );
  }

  return createNativeGoogleAuthError(
    rawCode || 'auth/native-google-failed',
    rawMessage || 'Native Google sign-in failed before Firebase could finish authentication.',
    error
  );
}

async function loadFirebaseAuthenticationPlugin() {
  try {
    const module = await import('@capacitor-firebase/authentication');
    const plugin = module?.FirebaseAuthentication || null;

    if (!plugin || typeof plugin.signInWithGoogle !== 'function') {
      throw createNativeGoogleAuthError(
        'auth/native-google-plugin-unavailable',
        'Native Google sign-in is not available in this build yet.'
      );
    }

    return { plugin };
  } catch (error) {
    if (isNativeGoogleAuthError(error)) {
      throw error;
    }

    throw createNativeGoogleAuthError(
      'auth/native-google-plugin-unavailable',
      'Native Google sign-in is not available in this build yet.',
      error
    );
  }
}

function withTimeout(operationPromise, { code, message, durationMs }) {
  let timeoutId = null;

  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = globalThis.setTimeout?.(() => {
      reject(
        createNativeGoogleAuthError(
          code,
          message
        )
      );
    }, durationMs);
  });

  return Promise.race([operationPromise, timeoutPromise]).finally(() => {
    if (timeoutId !== null) {
      globalThis.clearTimeout?.(timeoutId);
    }
  });
}

export function isNativeGoogleAuthContext(environment = globalThis) {
  return getIsCapacitorNativeContext(environment);
}

export async function signInWithNativeGoogle() {
  if (!isNativeGoogleAuthContext()) {
    throw createNativeGoogleAuthError(
      'auth/native-google-not-supported',
      'Native Google sign-in can only run inside the fitmacros mobile app.'
    );
  }

  const { plugin: FirebaseAuthentication } = await loadFirebaseAuthenticationPlugin();
  let nativeResult = null;

  try {
    nativeResult = await withTimeout(
      FirebaseAuthentication.signInWithGoogle({
        skipNativeAuth: true,
      }),
      {
        code: 'auth/native-google-timeout',
        message:
          'Mobile Google sign-in took too long to respond after the Google verification step. Try again from the mobile app.',
        durationMs: NATIVE_GOOGLE_PROVIDER_TIMEOUT_MS,
      }
    );
  } catch (error) {
    throw normalizeNativeGoogleError(error);
  }

  const idToken = String(nativeResult?.credential?.idToken || '').trim();
  const accessToken = String(nativeResult?.credential?.accessToken || '').trim();

  if (!idToken && !accessToken) {
    throw createNativeGoogleAuthError(
      'auth/native-google-missing-token',
      'Native Google sign-in did not return the Google token Firebase needs.'
    );
  }

  const firebaseCredential = GoogleAuthProvider.credential(
    idToken || null,
    accessToken || null
  );
  const credential = await withTimeout(
    signInWithCredential(auth, firebaseCredential),
    {
      code: 'auth/native-google-firebase-timeout',
      message:
        'Mobile Google sign-in returned from Google, but Firebase did not finish accepting the credential. Try again from the mobile app.',
      durationMs: NATIVE_GOOGLE_FIREBASE_CREDENTIAL_TIMEOUT_MS,
    }
  );

  return {
    mode: 'native',
    providerId: NATIVE_GOOGLE_PROVIDER_ID,
    credential,
    user: credential?.user || null,
    nativeCredential: nativeResult?.credential || null,
    nativeUser: nativeResult?.user || null,
  };
}

export async function signOutNativeGoogle() {
  if (!isNativeGoogleAuthContext()) {
    return { skipped: true };
  }

  const { plugin: FirebaseAuthentication } = await loadFirebaseAuthenticationPlugin();

  try {
    await FirebaseAuthentication.signOut();
    return { skipped: false };
  } catch (error) {
    throw normalizeNativeGoogleError(error);
  }
}
