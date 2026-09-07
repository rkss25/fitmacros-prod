import { useCallback, useEffect, useMemo, useState, type PropsWithChildren } from 'react';

import authService from '@/platform/auth/authService.native';
import type { AuthUserLike } from '@/platform/auth/authService.contract';

import { AuthSessionContext, type AuthProviderAvailabilityMap } from './AuthSessionContext';
import {
  ONBOARDING_STATUS,
  resolveAuthSessionStatus,
  resolvePostAuthPath,
} from './authSessionModel';

const NATIVE_AUTH_PENDING_MESSAGE =
  'Native sign-in providers are not active in this Phase 1 development build yet.';

function getNativeAuthImplementation() {
  const implementation = authService.implementation;

  if (!implementation) {
    const error = new Error(NATIVE_AUTH_PENDING_MESSAGE) as Error & { code?: string };
    error.code = 'native_auth_provider_pending';
    throw error;
  }

  return implementation;
}

function getNativeAuthErrorMessage(error: unknown): string {
  const code = String((error as { code?: string } | null)?.code || '');

  if (code === 'native_auth_provider_pending') {
    return NATIVE_AUTH_PENDING_MESSAGE;
  }

  return 'Unable to continue with sign-in right now.';
}

export default function AuthSessionProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthUserLike | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const [googleLoginInProgress, setGoogleLoginInProgress] = useState(false);
  const [facebookLoginInProgress, setFacebookLoginInProgress] = useState(false);
  const [emailLinkStatus, setEmailLinkStatus] = useState('idle');

  useEffect(() => {
    const unsubscribe = getNativeAuthImplementation().observeAuthState((nextUser) => {
      setUser(nextUser);
      setAuthLoading(false);
      setAuthReady(true);
    });

    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, []);

  const runPendingOperation = useCallback(async (
    operation: () => Promise<unknown>,
    setBusy?: (busy: boolean) => void,
  ) => {
    setAuthError('');
    setBusy?.(true);

    try {
      return await operation();
    } catch (error) {
      setAuthError(getNativeAuthErrorMessage(error));
      throw error;
    } finally {
      setBusy?.(false);
    }
  }, []);

  const loginWithGoogle = useCallback(
    () => runPendingOperation(
      () => getNativeAuthImplementation().signInWithGoogle(),
      setGoogleLoginInProgress,
    ),
    [runPendingOperation],
  );
  const loginWithFacebook = useCallback(
    () => runPendingOperation(
      () => getNativeAuthImplementation().signInWithFacebook(),
      setFacebookLoginInProgress,
    ),
    [runPendingOperation],
  );
  const loginWithEmailLink = useCallback(async (email: string) => {
    setEmailLinkStatus('sending');

    try {
      return await runPendingOperation(
        () => getNativeAuthImplementation().sendEmailSignInLink(email),
      );
    } finally {
      setEmailLinkStatus('idle');
    }
  }, [runPendingOperation]);
  const logout = useCallback(
    () => runPendingOperation(() => getNativeAuthImplementation().signOutUser()),
    [runPendingOperation],
  );
  const clearAuthError = useCallback(() => setAuthError(''), []);

  const onboardingStatus = ONBOARDING_STATUS.unknown;
  const profileKnown = false;
  const status = resolveAuthSessionStatus({
    authReady,
    authLoading,
    userId: user?.uid || '',
    profileKnown,
  });
  const postAuthPath = resolvePostAuthPath({ status, onboardingStatus });
  const providers = useMemo<AuthProviderAvailabilityMap>(() => {
    const reason = authService.status.reason || NATIVE_AUTH_PENDING_MESSAGE;
    const available = Boolean(authService.status.available);

    return Object.freeze({
      google: Object.freeze({ available, reason }),
      facebook: Object.freeze({ available, reason }),
      emailLink: Object.freeze({ available, reason }),
    });
  }, []);

  const value = useMemo(() => Object.freeze({
    status,
    user,
    authReady,
    authLoading,
    authLoginHandoffActive: false,
    authError,
    onboardingStatus,
    profileKnown,
    postAuthPath,
    googleLoginInProgress,
    facebookLoginInProgress,
    emailLinkStatus,
    emailLinkEmail: '',
    emailLinkRetryAfterSeconds: 0,
    providers,
    loginWithGoogle,
    loginWithFacebook,
    loginWithEmailLink,
    logout,
    clearAuthError,
  }), [
    authError,
    authLoading,
    authReady,
    clearAuthError,
    emailLinkStatus,
    facebookLoginInProgress,
    googleLoginInProgress,
    loginWithEmailLink,
    loginWithFacebook,
    loginWithGoogle,
    logout,
    postAuthPath,
    providers,
    status,
    user,
  ]);

  return (
    <AuthSessionContext.Provider value={value}>
      {children}
    </AuthSessionContext.Provider>
  );
}
