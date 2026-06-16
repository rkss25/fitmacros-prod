import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../lib/firebase/auth', () => ({
  getPreferredGoogleSignInMethod: vi.fn(() => 'popup'),
  observeAuthState: vi.fn(() => () => {}),
  resolveGoogleRedirectSignInResult: vi.fn(() => Promise.resolve(null)),
  signInWithGoogle: vi.fn(),
  signOutUser: vi.fn(),
}));

vi.mock('../lib/firebase/profileRepo', () => ({
  ensureUserProfileBootstrap: vi.fn(),
}));

vi.mock('../lib/observability/analytics', () => ({
  clearAnalyticsUserContext: vi.fn(),
  setAnalyticsUserContext: vi.fn(),
  trackEvent: vi.fn(),
}));

vi.mock('../lib/observability/eventCatalog', () => ({
  analyticsEvents: {
    authInitialized: 'auth_initialized',
    loginFailed: 'login_failed',
    loginStarted: 'login_started',
    loginSucceeded: 'login_succeeded',
    logoutFailed: 'logout_failed',
    logoutStarted: 'logout_started',
    logoutSucceeded: 'logout_succeeded',
    signupCompleted: 'signup_completed',
  },
}));

vi.mock('../lib/observability/errorReporter', () => ({
  reportError: vi.fn(),
}));

vi.mock('../lib/stores/storeSafety', () => ({
  safeSetStoreState: (set, updater) => set(updater),
}));

vi.mock('../lib/stores/storeEvents', () => ({
  emitStoreEvent: vi.fn(),
  storeEvents: {
    authLogoutStarted: 'auth_logout_started',
    authUserChanged: 'auth_user_changed',
  },
}));

const { useAuthStore } = await import('./authStore');
const { AUTH_PROVIDER_IDS } = await import('../lib/firebase/authProviders');

function resetAuthProviderState() {
  useAuthStore.setState({
    authProviderInProgress: '',
    authLastProvider: '',
  });
}

describe('authStore provider foundation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetAuthProviderState();
  });

  it('resolves the active provider from Firebase user provider data when no provider state is pending', () => {
    const user = { providerData: [{ providerId: 'facebook.com' }] };

    expect(useAuthStore.getState().resolveCurrentAuthProvider(user)).toBe(
      AUTH_PROVIDER_IDS.FACEBOOK
    );
  });

  it('prefers the provider currently in progress during auth handoff', () => {
    useAuthStore.setState({
      authProviderInProgress: AUTH_PROVIDER_IDS.GOOGLE,
    });

    const user = { providerData: [{ providerId: 'facebook.com' }] };

    expect(useAuthStore.getState().resolveCurrentAuthProvider(user)).toBe(
      AUTH_PROVIDER_IDS.GOOGLE
    );
  });

  it('falls back to the last known provider before using Firebase provider data', () => {
    useAuthStore.setState({
      authLastProvider: AUTH_PROVIDER_IDS.EMAIL_LINK,
    });

    const user = { providerData: [{ providerId: 'google.com' }] };

    expect(useAuthStore.getState().resolveCurrentAuthProvider(user)).toBe(
      AUTH_PROVIDER_IDS.EMAIL_LINK
    );
  });
});
