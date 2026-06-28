import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';

import { getIsCapacitorNativeContext } from '../pwa/isPwaContext';
import { auth } from './client';

const NATIVE_GOOGLE_PROVIDER_ID = 'google.com';

function createNativeGoogleAuthError(code, message, cause = null) {
  const error = new Error(message);
  error.code = code;

  if (cause) {
    error.cause = cause;
  }

  return error;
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
    return module.FirebaseAuthentication;
  } catch (error) {
    throw createNativeGoogleAuthError(
      'auth/native-google-plugin-unavailable',
      'Native Google sign-in is not available in this build yet.',
      error
    );
  }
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

  const FirebaseAuthentication = await loadFirebaseAuthenticationPlugin();
  let nativeResult = null;

  try {
    nativeResult = await FirebaseAuthentication.signInWithGoogle({
      skipNativeAuth: true,
    });
  } catch (error) {
    throw normalizeNativeGoogleError(error);
  }

  const idToken = String(nativeResult?.credential?.idToken || '').trim();

  if (!idToken) {
    throw createNativeGoogleAuthError(
      'auth/native-google-missing-token',
      'Native Google sign-in did not return the Google ID token needed by Firebase.'
    );
  }

  const firebaseCredential = GoogleAuthProvider.credential(idToken);
  const credential = await signInWithCredential(auth, firebaseCredential);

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

  const FirebaseAuthentication = await loadFirebaseAuthenticationPlugin();

  try {
    await FirebaseAuthentication.signOut();
    return { skipped: false };
  } catch (error) {
    throw normalizeNativeGoogleError(error);
  }
}
