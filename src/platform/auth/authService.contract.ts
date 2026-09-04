import type { PlatformServiceAdapter } from '../serviceAdapter';

type LegacyAuthModule = typeof import('@/lib/firebase/auth');

export type AuthServiceImplementation = Pick<
  LegacyAuthModule,
  | 'isCurrentEmailSignInLink'
  | 'getPendingEmailLinkEmail'
  | 'sendEmailSignInLink'
  | 'completeEmailLinkSignIn'
  | 'completePendingEmailLinkSignIn'
  | 'getPreferredGoogleSignInMethod'
  | 'signInWithGoogle'
  | 'signInWithFacebook'
  | 'resolveGoogleRedirectSignInResult'
  | 'observeAuthState'
  | 'signOutUser'
>;

export type AuthService = PlatformServiceAdapter<AuthServiceImplementation>;
