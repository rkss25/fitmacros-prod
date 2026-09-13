import { useCallback, useEffect, useMemo, useState, type PropsWithChildren } from 'react';

import { ensureNativeUserProfileBootstrap } from '@/data/firebase/nativeProfileBootstrap';
import authService from '@/platform/auth/authService.native';
import type { AuthUserLike } from '@/platform/auth/authService.contract';
import linksService from '@/platform/links/linksService.native';
import { unregisterCurrentNativePushToken } from '@/lib/firebase/notificationsRepo.native';

import { AuthSessionContext, type AuthProviderAvailabilityMap } from './AuthSessionContext';
import {
  getResolvedOnboardingStatus,
  isProfileKnown,
  resolveAuthSessionStatus,
  resolvePostAuthPath,
} from './authSessionModel';

function getNativeAuthImplementation() {
  const implementation = authService.implementation;
  if (!implementation) {
    throw new Error('Native authentication is unavailable in this build.');
  }
  return implementation;
}

function getNativeAuthErrorMessage(error: unknown): string {
  const code = String((error as { code?: string } | null)?.code || '');
  const message = String((error as Error | null)?.message || '').trim();

  if (code === 'auth/provider-cancelled' || code === 'ERR_REQUEST_CANCELED') return '';
  if (code === 'auth/invalid-email') return 'Enter a valid email address to continue.';
  if (code === 'auth/email-link-email-required') return 'Enter the same email address used to request this sign-in link.';
  if (code === 'auth/invalid-action-code') return 'This email sign-in link is invalid or has expired.';
  if (code.startsWith('native_auth_')) return message || 'This sign-in option is not available in this build yet.';
  if (message) return message;
  return 'Unable to continue with sign-in right now.';
}

export default function AuthSessionProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthUserLike | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const [googleLoginInProgress, setGoogleLoginInProgress] = useState(false);
  const [facebookLoginInProgress, setFacebookLoginInProgress] = useState(false);
  const [appleLoginInProgress, setAppleLoginInProgress] = useState(false);
  const [emailLinkStatus, setEmailLinkStatus] = useState('idle');
  const [emailLinkEmail, setEmailLinkEmail] = useState('');
  const [pendingEmailLink, setPendingEmailLink] = useState('');
  const [profile, setProfile] = useState<Record<string, unknown> | null>(null);
  const [profileWasCreated, setProfileWasCreated] = useState(false);
  const [profileBootstrapStatus, setProfileBootstrapStatus] = useState('idle');

  useEffect(() => {
    let active = true;
    const implementation = getNativeAuthImplementation();
    const unsubscribe = implementation.observeAuthState((nextUser) => {
      if (!active) return;
      setUser(nextUser);
      setAuthLoading(false);
      setAuthReady(true);
    });

    void Promise.resolve(implementation.getPendingEmailLinkEmail())
      .then((email) => {
        if (active) setEmailLinkEmail(String(email || '').trim());
      })
      .catch(() => {});

    return () => {
      active = false;
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  useEffect(() => {
    let active = true;
    const userId = String(user?.uid || '').trim();

    if (!userId || !user) {
      setProfile(null);
      setProfileWasCreated(false);
      setProfileBootstrapStatus('idle');
      return () => { active = false; };
    }

    setProfile(null);
    setProfileWasCreated(false);
    setProfileBootstrapStatus('loading');

    void ensureNativeUserProfileBootstrap(user)
      .then((result) => {
        if (!active) return;
        setProfile(result.profile);
        setProfileWasCreated(result.wasCreated);
        setProfileBootstrapStatus('ready');
      })
      .catch(() => {
        if (!active) return;
        setProfile(null);
        setProfileWasCreated(false);
        setProfileBootstrapStatus('failed');
      });

    return () => {
      active = false;
    };
  }, [user]);

  const handleEmailLink = useCallback(async (url: string) => {
    const implementation = getNativeAuthImplementation();
    const candidate = String(url || '').trim();
    if (!candidate || !(await implementation.isCurrentEmailSignInLink(candidate))) return;

    setAuthError('');
    setPendingEmailLink(candidate);
    setEmailLinkStatus('completing');

    try {
      const result = await implementation.completePendingEmailLinkSignIn(candidate) as { needsEmail?: boolean } | null;
      if (result?.needsEmail) {
        setEmailLinkEmail('');
        setEmailLinkStatus('needs_email');
        return;
      }

      setPendingEmailLink('');
      setEmailLinkStatus('completed');
    } catch (error) {
      setEmailLinkStatus('failed');
      const message = getNativeAuthErrorMessage(error);
      if (message) setAuthError(message);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const implementation = linksService.implementation;

    if (!implementation) return () => { active = false; };

    void implementation.getInitialUrl()
      .then((url) => {
        if (active && url) void handleEmailLink(url);
      })
      .catch(() => {});

    const subscription = implementation.subscribe((url) => {
      if (active) void handleEmailLink(url);
    });

    return () => {
      active = false;
      subscription.remove();
    };
  }, [handleEmailLink]);

  const runOperation = useCallback(async (
    operation: () => Promise<unknown>,
    setBusy?: (busy: boolean) => void,
  ) => {
    setAuthError('');
    setBusy?.(true);

    try {
      return await operation();
    } catch (error) {
      const message = getNativeAuthErrorMessage(error);
      if (message) setAuthError(message);
      throw error;
    } finally {
      setBusy?.(false);
    }
  }, []);

  const loginWithGoogle = useCallback(
    () => runOperation(
      () => getNativeAuthImplementation().signInWithGoogle(),
      setGoogleLoginInProgress,
    ),
    [runOperation],
  );
  const loginWithFacebook = useCallback(
    () => runOperation(
      () => getNativeAuthImplementation().signInWithFacebook(),
      setFacebookLoginInProgress,
    ),
    [runOperation],
  );
  const loginWithApple = useCallback(
    () => runOperation(
      () => getNativeAuthImplementation().signInWithApple(),
      setAppleLoginInProgress,
    ),
    [runOperation],
  );
  const loginWithEmailLink = useCallback(async (email: string) => {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const implementation = getNativeAuthImplementation();

    if (pendingEmailLink || emailLinkStatus === 'needs_email') {
      setEmailLinkStatus('completing');
      setEmailLinkEmail(normalizedEmail);
      try {
        const result = await runOperation(
          () => implementation.completeEmailLinkSignIn(normalizedEmail, pendingEmailLink),
        );
        setPendingEmailLink('');
        setEmailLinkStatus('completed');
        return result;
      } catch (error) {
        setEmailLinkStatus('failed');
        throw error;
      }
    }

    setEmailLinkStatus('sending');
    setEmailLinkEmail(normalizedEmail);
    try {
      const result = await runOperation(() => implementation.sendEmailSignInLink(normalizedEmail));
      setEmailLinkStatus('sent');
      return result;
    } catch (error) {
      setEmailLinkStatus('failed');
      throw error;
    }
  }, [emailLinkStatus, pendingEmailLink, runOperation]);
  const logout = useCallback(
    () => runOperation(async () => {
      await unregisterCurrentNativePushToken().catch(() => {});
      return getNativeAuthImplementation().signOutUser();
    }),
    [runOperation],
  );
  const clearAuthError = useCallback(() => setAuthError(''), []);
  const refreshProfile = useCallback(async () => {
    if (!user?.uid) {
      setProfile(null);
      setProfileWasCreated(false);
      setProfileBootstrapStatus('idle');
      return null;
    }

    setProfileBootstrapStatus('loading');
    try {
      const result = await ensureNativeUserProfileBootstrap(user);
      setProfile(result.profile);
      setProfileWasCreated(result.wasCreated);
      setProfileBootstrapStatus('ready');
      return result.profile;
    } catch (error) {
      setProfileBootstrapStatus('failed');
      throw error;
    }
  }, [user]);

  const userId = user?.uid || '';
  const onboardingStatus = getResolvedOnboardingStatus({
    profile,
    wasCreated: profileWasCreated,
    bootstrapStatus: profileBootstrapStatus,
    userId,
  });
  const profileKnown = isProfileKnown({
    userId,
    onboardingStatus,
    bootstrapStatus: profileBootstrapStatus,
  });
  const status = resolveAuthSessionStatus({
    authReady,
    authLoading,
    userId,
    profileKnown,
  });
  const postAuthPath = resolvePostAuthPath({ status, onboardingStatus });
  const providers = useMemo<AuthProviderAvailabilityMap>(
    () => getNativeAuthImplementation().getProviderAvailability(),
    [],
  );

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
    appleLoginInProgress,
    emailLinkStatus,
    emailLinkEmail,
    emailLinkRetryAfterSeconds: 0,
    providers,
    loginWithGoogle,
    loginWithFacebook,
    loginWithApple,
    loginWithEmailLink,
    logout,
    refreshProfile,
    clearAuthError,
  }), [
    appleLoginInProgress,
    authError,
    authLoading,
    authReady,
    clearAuthError,
    emailLinkEmail,
    emailLinkStatus,
    facebookLoginInProgress,
    googleLoginInProgress,
    loginWithApple,
    loginWithEmailLink,
    loginWithFacebook,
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
