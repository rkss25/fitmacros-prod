import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  GoogleSignin,
  isSuccessResponse,
} from '@react-native-google-signin/google-signin';
import {
  AppleAuthProvider,
  GoogleAuthProvider,
  getAuth,
  isSignInWithEmailLink,
  onAuthStateChanged,
  signInWithCredential,
  signInWithEmailLink,
  signOut,
  type User,
} from '@react-native-firebase/auth';
import * as AppleAuthentication from 'expo-apple-authentication';
import Constants from 'expo-constants';
import * as Crypto from 'expo-crypto';
import { Platform } from 'react-native';

import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type {
  AuthProviderCapabilityMap,
  AuthService,
  AuthServiceImplementation,
  AuthUserLike,
} from './authService.contract';

const PENDING_EMAIL_STORAGE_KEY = 'fitmacros.auth.emailLink.pendingEmail';
const CANONICAL_LOGIN_URL = 'https://fitmacros.app/login';
const DEFAULT_FIREBASE_PROJECT_ID = 'fitmacros-219b1';
const DEFAULT_FUNCTIONS_REGION = 'us-central1';
const DEFAULT_GOOGLE_WEB_CLIENT_ID = '971086297704-gjt2a5ghndj5eu6adfushn2vrsbtlhhe.apps.googleusercontent.com';

function readExtraValue(key: string, fallback = ''): string {
  const value = Constants.expoConfig?.extra?.[key];
  return String(value ?? fallback).trim();
}

function readExtraBoolean(key: string, fallback = false): boolean {
  const value = Constants.expoConfig?.extra?.[key];
  return typeof value === 'boolean' ? value : fallback;
}

function createAuthError(code: string, message: string): Error & { code: string } {
  const error = new Error(message) as Error & { code: string };
  error.code = code;
  return error;
}

function normalizeEmail(email: string): string {
  return String(email || '').trim().toLowerCase();
}

function mapNativeUser(user: User | null): AuthUserLike | null {
  if (!user) return null;

  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
  };
}

function getProviderAvailability(): AuthProviderCapabilityMap {
  const nativeFirebaseConfigured = readExtraBoolean('nativeFirebaseConfigured');
  const androidGoogleOAuthReady = readExtraBoolean('androidGoogleOAuthReady');
  const googleWebClientId = readExtraValue('googleWebClientId', DEFAULT_GOOGLE_WEB_CLIENT_ID);
  const firebaseReason = 'Native Firebase client configuration is not registered for this app variant yet.';
  const androidGoogleReason = 'Google sign-in needs this Android build signing SHA-1 registered in Firebase before it can be used.';

  const googleAvailable = nativeFirebaseConfigured
    && Boolean(googleWebClientId)
    && (Platform.OS !== 'android' || androidGoogleOAuthReady);
  const appleAvailable = nativeFirebaseConfigured && Platform.OS === 'ios';
  const emailLinkAvailable = nativeFirebaseConfigured;

  return Object.freeze({
    google: Object.freeze({
      available: googleAvailable,
      reason: googleAvailable
        ? undefined
        : !nativeFirebaseConfigured
          ? firebaseReason
          : androidGoogleReason,
    }),
    facebook: Object.freeze({
      available: false,
      reason: 'Facebook native sign-in is not part of the approved Phase 2B provider activation.',
    }),
    emailLink: Object.freeze({
      available: emailLinkAvailable,
      reason: emailLinkAvailable ? undefined : firebaseReason,
    }),
    apple: Object.freeze({
      available: appleAvailable,
      reason: appleAvailable
        ? undefined
        : Platform.OS === 'ios'
          ? firebaseReason
          : 'Sign in with Apple is available on iOS only.',
    }),
  });
}

function assertProviderAvailable(provider: keyof AuthProviderCapabilityMap): void {
  const capability = getProviderAvailability()[provider];
  if (capability.available) return;

  throw createAuthError(
    `native_auth_${provider}_unavailable`,
    capability.reason || 'This native sign-in provider is not available yet.',
  );
}

let googleConfigured = false;
function configureGoogleSignIn(): void {
  if (googleConfigured) return;
  const webClientId = readExtraValue('googleWebClientId', DEFAULT_GOOGLE_WEB_CLIENT_ID);
  GoogleSignin.configure({
    webClientId,
    offlineAccess: false,
  });
  googleConfigured = true;
}

async function sendNativeEmailSignInLink(email: string): Promise<{ message?: string }> {
  assertProviderAvailable('emailLink');
  const normalizedEmail = normalizeEmail(email);
  if (!/^.+@.+\..+$/.test(normalizedEmail)) {
    throw createAuthError('auth/invalid-email', 'Enter a valid email address to continue.');
  }

  const projectId = readExtraValue('firebaseProjectId', DEFAULT_FIREBASE_PROJECT_ID);
  const region = readExtraValue('firebaseFunctionsRegion', DEFAULT_FUNCTIONS_REGION);
  const appVariant = readExtraValue('appVariant', 'production');
  const endpoint = `https://${region}-${projectId}.cloudfunctions.net/requestEmailSignInLink`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: normalizedEmail,
      continueUrl: CANONICAL_LOGIN_URL,
      platform: Platform.OS,
      appVariant,
    }),
  });
  const payload = await response.json().catch(() => ({})) as { error?: string; message?: string };

  if (!response.ok) {
    throw createAuthError(
      'auth/email-link-request-failed',
      payload.error || 'Unable to send the email sign-in link right now.',
    );
  }

  await AsyncStorage.setItem(PENDING_EMAIL_STORAGE_KEY, normalizedEmail);
  return payload;
}

async function completeNativeEmailLinkSignIn(email: string, link?: string): Promise<unknown> {
  assertProviderAvailable('emailLink');
  const normalizedEmail = normalizeEmail(email);
  const candidateLink = String(link || '').trim();

  if (!normalizedEmail) {
    throw createAuthError('auth/email-link-email-required', 'Enter the same email address used to request this sign-in link.');
  }
  if (!candidateLink || !(await isSignInWithEmailLink(getAuth(), candidateLink))) {
    throw createAuthError('auth/invalid-action-code', 'This email sign-in link is invalid or has expired.');
  }

  const result = await signInWithEmailLink(getAuth(), normalizedEmail, candidateLink);
  await AsyncStorage.removeItem(PENDING_EMAIL_STORAGE_KEY);
  return result;
}

async function completePendingNativeEmailLinkSignIn(link?: string): Promise<unknown> {
  const email = normalizeEmail(await AsyncStorage.getItem(PENDING_EMAIL_STORAGE_KEY) || '');
  if (!email) {
    return Object.freeze({ needsEmail: true });
  }

  return completeNativeEmailLinkSignIn(email, link);
}

async function signInNativeWithGoogle(): Promise<unknown> {
  assertProviderAvailable('google');
  configureGoogleSignIn();

  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  const response = await GoogleSignin.signIn();
  if (!isSuccessResponse(response)) {
    throw createAuthError('auth/provider-cancelled', 'Google sign-in was cancelled.');
  }

  const idToken = response.data.idToken;
  if (!idToken) {
    throw createAuthError('auth/google-id-token-missing', 'Google did not return the ID token needed to sign in to Firebase.');
  }

  const credential = GoogleAuthProvider.credential(idToken);
  return signInWithCredential(getAuth(), credential);
}

async function signInNativeWithApple(): Promise<unknown> {
  assertProviderAvailable('apple');
  const available = await AppleAuthentication.isAvailableAsync();
  if (!available) {
    throw createAuthError('auth/apple-unavailable', 'Sign in with Apple is not available on this device.');
  }

  const rawNonce = Crypto.randomUUID().replace(/-/g, '');
  const hashedNonce = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    rawNonce,
  );
  const appleCredential = await AppleAuthentication.signInAsync({
    requestedScopes: [
      AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
      AppleAuthentication.AppleAuthenticationScope.EMAIL,
    ],
    nonce: hashedNonce,
  });

  if (!appleCredential.identityToken) {
    throw createAuthError('auth/apple-id-token-missing', 'Apple did not return the identity token needed to sign in to Firebase.');
  }

  const credential = AppleAuthProvider.credential(appleCredential.identityToken, rawNonce);
  return signInWithCredential(getAuth(), credential);
}

async function signOutNativeUser(): Promise<void> {
  await signOut(getAuth());
  try {
    await GoogleSignin.signOut();
  } catch {
    // Firebase sign-out is authoritative. Google may not have an active native session.
  }
}

const implementation: AuthServiceImplementation = Object.freeze({
  isCurrentEmailSignInLink: async (link = '') => {
    const candidateLink = String(link || '').trim();
    return Boolean(candidateLink) && isSignInWithEmailLink(getAuth(), candidateLink);
  },
  getPendingEmailLinkEmail: async () => normalizeEmail(await AsyncStorage.getItem(PENDING_EMAIL_STORAGE_KEY) || ''),
  getProviderAvailability,
  sendEmailSignInLink: sendNativeEmailSignInLink,
  completeEmailLinkSignIn: completeNativeEmailLinkSignIn,
  completePendingEmailLinkSignIn: completePendingNativeEmailLinkSignIn,
  getPreferredGoogleSignInMethod: () => 'native_google_signin',
  signInWithGoogle: signInNativeWithGoogle,
  signInWithFacebook: () => Promise.reject(createAuthError(
    'native_auth_facebook_unavailable',
    'Facebook native sign-in is not part of the approved Phase 2B provider activation.',
  )),
  signInWithApple: signInNativeWithApple,
  resolveGoogleRedirectSignInResult: async () => null,
  observeAuthState: (callback) => onAuthStateChanged(getAuth(), (user) => callback(mapNativeUser(user))),
  signOutUser: signOutNativeUser,
});

const authService: AuthService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'auth',
    provider: 'react-native-firebase-auth',
    mode: 'active',
    available: readExtraBoolean('nativeFirebaseConfigured'),
    reason: readExtraBoolean('nativeFirebaseConfigured')
      ? undefined
      : 'This app variant does not have its own native Firebase client registration yet.',
  }),
  implementation,
});

export default authService;
