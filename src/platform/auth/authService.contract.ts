import type { PlatformServiceAdapter } from '../serviceAdapter';

export type AuthUserLike = Readonly<{
  uid: string;
  email?: string | null;
  displayName?: string | null;
  photoURL?: string | null;
}> & Record<string, unknown>;

export type AuthObserver = (user: AuthUserLike | null) => void;
export type AuthUnsubscribe = () => void;

export type AuthProviderKey = 'google' | 'facebook' | 'emailLink' | 'apple';
export type AuthProviderCapability = Readonly<{
  available: boolean;
  reason?: string;
}>;
export type AuthProviderCapabilityMap = Readonly<Record<AuthProviderKey, AuthProviderCapability>>;

export type AuthServiceImplementation = Readonly<{
  isCurrentEmailSignInLink(link?: string): boolean | Promise<boolean>;
  getPendingEmailLinkEmail(): string | Promise<string>;
  getProviderAvailability(): AuthProviderCapabilityMap;
  sendEmailSignInLink(email: string): Promise<unknown>;
  completeEmailLinkSignIn(email: string, link?: string): Promise<unknown>;
  completePendingEmailLinkSignIn(link?: string): Promise<unknown>;
  getPreferredGoogleSignInMethod(): unknown;
  signInWithGoogle(): Promise<unknown>;
  signInWithFacebook(): Promise<unknown>;
  signInWithApple(): Promise<unknown>;
  resolveGoogleRedirectSignInResult(): Promise<unknown>;
  observeAuthState(callback: AuthObserver): AuthUnsubscribe;
  signOutUser(): Promise<unknown>;
}>;

export type AuthService = PlatformServiceAdapter<AuthServiceImplementation>;
