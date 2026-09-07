import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { AuthService, AuthServiceImplementation, AuthUserLike } from './authService.contract';

class NativeAuthProviderPendingError extends Error {
  readonly code = 'native_auth_provider_pending';

  constructor(operation: string) {
    super(`Native authentication provider is not active yet: ${operation}`);
    this.name = 'NativeAuthProviderPendingError';
  }
}

function rejectPending(operation: string): Promise<never> {
  return Promise.reject(new NativeAuthProviderPendingError(operation));
}

const implementation: AuthServiceImplementation = Object.freeze({
  isCurrentEmailSignInLink: () => false,
  getPendingEmailLinkEmail: () => '',
  sendEmailSignInLink: () => rejectPending('sendEmailSignInLink'),
  completeEmailLinkSignIn: () => rejectPending('completeEmailLinkSignIn'),
  completePendingEmailLinkSignIn: () => rejectPending('completePendingEmailLinkSignIn'),
  getPreferredGoogleSignInMethod: () => 'native_provider_pending',
  signInWithGoogle: () => rejectPending('signInWithGoogle'),
  signInWithFacebook: () => rejectPending('signInWithFacebook'),
  resolveGoogleRedirectSignInResult: () => rejectPending('resolveGoogleRedirectSignInResult'),
  observeAuthState: (callback) => {
    callback(null as AuthUserLike | null);
    return () => {};
  },
  signOutUser: () => rejectPending('signOutUser'),
});

const authService: AuthService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'auth',
    provider: 'react-native-firebase-auth',
    mode: 'pending',
    available: false,
    reason: 'Phase 1D supplies a browser-free native auth compile contract. React Native Firebase Auth/provider activation is deferred until the native auth milestone; Phase 2 completes provider flows.',
  }),
  implementation,
});

export default authService;
