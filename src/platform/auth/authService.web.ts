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

const implementation = Object.freeze({
  isCurrentEmailSignInLink,
  getPendingEmailLinkEmail,
  sendEmailSignInLink,
  completeEmailLinkSignIn,
  completePendingEmailLinkSignIn,
  getPreferredGoogleSignInMethod,
  signInWithGoogle,
  signInWithFacebook,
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
