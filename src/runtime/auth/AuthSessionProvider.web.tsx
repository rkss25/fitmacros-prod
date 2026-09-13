import { useEffect, useMemo, type PropsWithChildren } from 'react';

import authService from '@/platform/auth/authService.web';
import type { AuthServiceImplementation } from '@/platform/auth/authService.contract';
import {
  useLoadProfileAction,
  useProfileLoadStatus,
  useProfileRecord,
} from '@/stores/profileStore.selectors';
import { useAuthStore } from '@/stores/authStore';
import {
  useAuthBootstrapProfile,
  useAuthBootstrapStatus,
  useAuthBootstrapWasCreated,
  useAuthError,
  useAuthLoading,
  useAuthLoginHandoffActive,
  useAuthReady,
  useAuthUser,
  useClearAuthErrorAction,
  useClearAuthLoginHandoffAction,
  useEmailLinkEmail,
  useEmailLinkRetryAfterSeconds,
  useEmailLinkStatus,
  useFacebookLoginInProgress,
  useInitAuthAction,
  useLoginWithEmailLinkAction,
  useLoginWithFacebookAction,
  useLoginWithGoogleAction,
  useLogoutAction,
} from '@/stores/authStore.selectors';

import { AuthSessionContext, type AuthProviderAvailabilityMap } from './AuthSessionContext';
import {
  getResolvedOnboardingStatus,
  isProfileKnown,
  resolveAuthSessionStatus,
  resolvePostAuthPath,
} from './authSessionModel';

function getRequiredWebAuthImplementation(): AuthServiceImplementation {
  const implementation = authService.implementation;

  if (!implementation) {
    throw new Error('Web auth service implementation is unavailable.');
  }

  return implementation;
}

const authImplementation = getRequiredWebAuthImplementation();

export default function AuthSessionProvider({ children }: PropsWithChildren) {
  const user = useAuthUser();
  const authLoading = useAuthLoading();
  const authReady = useAuthReady();
  const authError = useAuthError();
  const authLoginHandoffActive = useAuthLoginHandoffActive();
  const facebookLoginInProgress = useFacebookLoginInProgress();
  const emailLinkStatus = useEmailLinkStatus();
  const emailLinkEmail = useEmailLinkEmail();
  const emailLinkRetryAfterSeconds = useEmailLinkRetryAfterSeconds();
  const authBootstrapProfile = useAuthBootstrapProfile();
  const authBootstrapWasCreated = useAuthBootstrapWasCreated();
  const authBootstrapStatus = useAuthBootstrapStatus();
  const profileRecord = useProfileRecord();
  const profileLoadStatus = useProfileLoadStatus();
  const loadProfile = useLoadProfileAction();
  const googleLoginInProgress = useAuthStore((state) => Boolean(state.googleLoginInProgress));
  const initAuth = useInitAuthAction();
  const loginWithGoogle = useLoginWithGoogleAction();
  const loginWithFacebook = useLoginWithFacebookAction();
  const loginWithEmailLink = useLoginWithEmailLinkAction();
  const logout = useLogoutAction();
  const clearAuthError = useClearAuthErrorAction();
  const clearAuthLoginHandoff = useClearAuthLoginHandoffAction();
  const userId = user?.uid || '';

  useEffect(() => {
    const unsubscribe = initAuth();

    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [initAuth]);

  const profileForCurrentUser = profileRecord && (!profileRecord.uid || profileRecord.uid === userId)
    ? profileRecord
    : null;
  const bootstrapProfileForCurrentUser = authBootstrapProfile
    && (!(authBootstrapProfile as Record<string, unknown>).uid || (authBootstrapProfile as Record<string, unknown>).uid === userId)
    ? authBootstrapProfile
    : null;
  const confirmedProfile = profileForCurrentUser || bootstrapProfileForCurrentUser;
  const resolvedBootstrapStatus = profileLoadStatus === 'failed' || authBootstrapStatus === 'failed'
    ? 'failed'
    : authBootstrapStatus;
  const onboardingStatus = getResolvedOnboardingStatus({
    profile: confirmedProfile as Record<string, unknown> | null,
    wasCreated: authBootstrapWasCreated,
    bootstrapStatus: resolvedBootstrapStatus,
    userId,
  });
  const profileKnown = isProfileKnown({
    userId,
    onboardingStatus,
    bootstrapStatus: resolvedBootstrapStatus,
  });
  const status = resolveAuthSessionStatus({
    authReady,
    authLoading,
    authLoginHandoffActive,
    userId,
    profileKnown,
  });
  const postAuthPath = resolvePostAuthPath({ status, onboardingStatus });

  useEffect(() => {
    if (!authReady || typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }

    const root = document.documentElement;
    const sessionHintKey = 'fitmacros.auth.sessionHint';

    try {
      if (user) {
        window.localStorage.setItem(sessionHintKey, 'authenticated');
        root.setAttribute('data-auth-session-hint', 'authenticated');
      } else {
        window.localStorage.removeItem(sessionHintKey);
        root.removeAttribute('data-auth-session-hint');
        root.removeAttribute('data-auth-entry-surface');
      }
    } catch {
      if (!user) {
        root.removeAttribute('data-auth-session-hint');
        root.removeAttribute('data-auth-entry-surface');
      }
    }
  }, [authReady, user]);

  useEffect(() => {
    if (
      !authLoginHandoffActive
      || !user
      || !authReady
      || authLoading
      || !profileKnown
    ) {
      return;
    }

    clearAuthLoginHandoff();
  }, [
    authLoading,
    authLoginHandoffActive,
    authReady,
    clearAuthLoginHandoff,
    profileKnown,
    user,
  ]);
  const providers = useMemo<AuthProviderAvailabilityMap>(() => authImplementation.getProviderAvailability(), []);
  const loginWithApple = useMemo(() => () => authImplementation.signInWithApple(), []);
  const refreshProfile = useMemo(() => async () => {
    if (!userId) return null;
    return loadProfile(userId, { throwOnError: true });
  }, [loadProfile, userId]);

  const value = useMemo(() => Object.freeze({
    status,
    user,
    authReady,
    authLoading,
    authLoginHandoffActive,
    authError,
    onboardingStatus,
    profileKnown,
    postAuthPath,
    googleLoginInProgress,
    facebookLoginInProgress,
    appleLoginInProgress: false,
    emailLinkStatus,
    emailLinkEmail,
    emailLinkRetryAfterSeconds,
    providers,
    loginWithGoogle,
    loginWithFacebook,
    loginWithApple,
    loginWithEmailLink,
    logout,
    refreshProfile,
    clearAuthError,
  }), [
    authError,
    authLoading,
    authLoginHandoffActive,
    authReady,
    clearAuthError,
    emailLinkEmail,
    emailLinkRetryAfterSeconds,
    emailLinkStatus,
    facebookLoginInProgress,
    googleLoginInProgress,
    loginWithEmailLink,
    loginWithFacebook,
    loginWithApple,
    loginWithGoogle,
    logout,
    refreshProfile,
    onboardingStatus,
    postAuthPath,
    profileKnown,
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
