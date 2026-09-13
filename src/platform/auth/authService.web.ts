import {
  completeEmailLinkSignIn,
  completePendingEmailLinkSignIn,
  getPendingEmailLinkEmail,
  getPreferredGoogleSignInMethod,
  isCurrentEmailSignInLink,
  observeAuthState,
  resolveGoogleRedirectSignInResult,
  sendEmailSignInLink,
  signInWithFacebook,
  signInWithGoogle,
  signOutUser,
} from '@/lib/firebase/auth';

import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { AuthService, AuthServiceImplementation } from './authService.contract';

const WEB_PROVIDER_AVAILABILITY = Object.freeze({
  google: Object.freeze({ available: true }),
  facebook: Object.freeze({ available: true }),
  emailLink: Object.freeze({ available: true }),
  apple: Object.freeze({ available: false, reason: 'Sign in with Apple is provided by the native iOS adapter.' }),
});

const implementation = Object.freeze({
  isCurrentEmailSignInLink,
  getPendingEmailLinkEmail,
  getProviderAvailability: () => WEB_PROVIDER_AVAILABILITY,
  sendEmailSignInLink,
  completeEmailLinkSignIn,
  completePendingEmailLinkSignIn,
  getPreferredGoogleSignInMethod,
  signInWithGoogle,
  signInWithFacebook,
  signInWithApple: () => Promise.reject(new Error('Sign in with Apple is provided by the native iOS adapter.')),
  resolveGoogleRedirectSignInResult,
  observeAuthState,
  signOutUser,
}) as unknown as AuthServiceImplementation;

const authService: AuthService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'auth',
    provider: 'firebase-js-auth',
    mode: 'active',
    available: true,
  }),
  implementation,
});

export default authService;
