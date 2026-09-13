import { createContext, useContext } from 'react';

import type {
  AuthProviderCapability,
  AuthUserLike,
} from '@/platform/auth/authService.contract';

import type {
  AuthRouteTarget,
  AuthSessionStatus,
  OnboardingStatus,
} from './authSessionModel';

export type AuthProviderAvailability = AuthProviderCapability;

export type AuthProviderAvailabilityMap = Readonly<{
  google: AuthProviderAvailability;
  facebook: AuthProviderAvailability;
  emailLink: AuthProviderAvailability;
  apple: AuthProviderAvailability;
}>;

export type AuthSessionValue = Readonly<{
  status: AuthSessionStatus;
  user: AuthUserLike | null;
  authReady: boolean;
  authLoading: boolean;
  authLoginHandoffActive: boolean;
  authError: string;
  onboardingStatus: OnboardingStatus;
  profileKnown: boolean;
  postAuthPath: AuthRouteTarget;
  googleLoginInProgress: boolean;
  facebookLoginInProgress: boolean;
  appleLoginInProgress: boolean;
  emailLinkStatus: string;
  emailLinkEmail: string;
  emailLinkRetryAfterSeconds: number;
  providers: AuthProviderAvailabilityMap;
  loginWithGoogle(): Promise<unknown>;
  loginWithFacebook(): Promise<unknown>;
  loginWithApple(): Promise<unknown>;
  loginWithEmailLink(email: string): Promise<unknown>;
  logout(): Promise<unknown>;
  refreshProfile(): Promise<unknown>;
  clearAuthError(): void;
}>;

export const AuthSessionContext = createContext<AuthSessionValue | null>(null);

export function useAuthSession(): AuthSessionValue {
  const value = useContext(AuthSessionContext);

  if (!value) {
    throw new Error('useAuthSession must be used inside AuthSessionProvider.');
  }

  return value;
}
