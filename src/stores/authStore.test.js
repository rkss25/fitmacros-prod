import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../lib/firebase/auth', () => ({
  completeEmailLinkSignIn: vi.fn(),
  completePendingEmailLinkSignIn: vi.fn(() => Promise.resolve(null)),
  getPendingEmailLinkEmail: vi.fn(() => ''),
  getPreferredGoogleSignInMethod: vi.fn(() => 'popup'),
  isCurrentEmailSignInLink: vi.fn(() => false),
  observeAuthState: vi.fn(() => () => {}),
  resolveGoogleRedirectSignInResult: vi.fn(() => Promise.resolve(null)),
  sendEmailSignInLink: vi.fn(),
  signInWithFacebook: vi.fn(),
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

const {
  completeEmailLinkSignIn,
  getPreferredGoogleSignInMethod,
  isCurrentEmailSignInLink,
  sendEmailSignInLink,
  signInWithFacebook,
  signInWithGoogle,
} = await import('../lib/firebase/auth');
const { trackEvent } = await import('../lib/observability/analytics');
const { useAuthStore } = await import('./authStore');
const { AUTH_PROVIDER_IDS } = await import('../lib/firebase/authProviders');

function resetAuthProviderState() {
  useAuthStore.setState({
    googleLoginInProgress: false,
    facebookLoginInProgress: false,
    emailLinkStatus: 'idle',
    emailLinkEmail: '',
    emailLinkRetryAfterSeconds: 0,
    authProviderInProgress: '',
    authLastProvider: '',
    authError: '',
    authLoginHandoffActive: false,
  });
}

describe('authStore provider foundation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getPreferredGoogleSignInMethod.mockReturnValue('popup');
    isCurrentEmailSignInLink.mockReturnValue(false);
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



  it('surfaces Google popup-blocked errors without falling back to same-tab redirect copy', async () => {
    signInWithGoogle.mockRejectedValue({ code: 'auth/popup-blocked' });

    await expect(useAuthStore.getState().loginWithGoogle()).rejects.toEqual({
      code: 'auth/popup-blocked',
    });

    expect(useAuthStore.getState().authError).toBe(
      'Google sign-in pop-up was blocked. Allow pop-ups for fitmacros, then try again.'
    );
    expect(useAuthStore.getState().authLastProvider).toBe(AUTH_PROVIDER_IDS.GOOGLE);
    expect(useAuthStore.getState().googleLoginInProgress).toBe(false);
  });


  it('uses the native Google method state for Capacitor sign-in results', async () => {
    getPreferredGoogleSignInMethod.mockReturnValue('native');
    signInWithGoogle.mockResolvedValue({
      mode: 'native',
      user: { uid: 'native-user-1' },
    });

    await useAuthStore.getState().loginWithGoogle();

    expect(trackEvent).toHaveBeenCalledWith('login_started', {
      provider: AUTH_PROVIDER_IDS.GOOGLE,
      method: 'native',
    });
    expect(trackEvent).toHaveBeenCalledWith('login_succeeded', {
      provider: AUTH_PROVIDER_IDS.GOOGLE,
      method: 'native',
    });
    expect(useAuthStore.getState().googleLoginInProgress).toBe(false);
    expect(useAuthStore.getState().authLoginHandoffActive).toBe(true);
  });

  it('surfaces native Google token setup failures with mobile-specific copy', async () => {
    const error = new Error('Missing token');
    error.code = 'auth/native-google-missing-token';
    signInWithGoogle.mockRejectedValue(error);

    await expect(useAuthStore.getState().loginWithGoogle()).rejects.toMatchObject({
      code: 'auth/native-google-missing-token',
    });

    expect(useAuthStore.getState().authError).toBe(
      'Mobile Google sign-in did not return the token Firebase needs. Verify the native Google setup, then try again.'
    );
  });

  it('resets native Google loading state when the native bridge times out', async () => {
    getPreferredGoogleSignInMethod.mockReturnValue('native');
    const error = new Error('Native Google sign-in timed out.');
    error.code = 'auth/native-google-timeout';
    signInWithGoogle.mockRejectedValue(error);

    await expect(useAuthStore.getState().loginWithGoogle()).rejects.toMatchObject({
      code: 'auth/native-google-timeout',
    });

    expect(useAuthStore.getState().authError).toBe(
      'Mobile Google sign-in took too long to respond after the Google verification step. Try again from the mobile app.'
    );
    expect(useAuthStore.getState().googleLoginInProgress).toBe(false);
    expect(useAuthStore.getState().authProviderInProgress).toBe('');
    expect(useAuthStore.getState().authLoginHandoffActive).toBe(false);
  });


  it('resets native Google loading state when Firebase JS credential sign-in times out', async () => {
    getPreferredGoogleSignInMethod.mockReturnValue('native');
    const error = new Error('Firebase JS credential sign-in timed out.');
    error.code = 'auth/native-google-firebase-timeout';
    signInWithGoogle.mockRejectedValue(error);

    await expect(useAuthStore.getState().loginWithGoogle()).rejects.toMatchObject({
      code: 'auth/native-google-firebase-timeout',
    });

    expect(useAuthStore.getState().authError).toBe(
      'Google verified your account, but Firebase did not finish signing in. Try again from the mobile app.'
    );
    expect(useAuthStore.getState().googleLoginInProgress).toBe(false);
    expect(useAuthStore.getState().authProviderInProgress).toBe('');
    expect(useAuthStore.getState().authLoginHandoffActive).toBe(false);
  });

  it('tracks Facebook as the active provider during Facebook sign-in', async () => {
    signInWithFacebook.mockResolvedValue({
      mode: 'popup',
      user: { uid: 'facebook-user-1' },
    });

    await useAuthStore.getState().loginWithFacebook();

    expect(signInWithFacebook).toHaveBeenCalledTimes(1);
    expect(trackEvent).toHaveBeenCalledWith('login_started', {
      provider: AUTH_PROVIDER_IDS.FACEBOOK,
      method: 'popup',
    });
    expect(trackEvent).toHaveBeenCalledWith('login_succeeded', {
      provider: AUTH_PROVIDER_IDS.FACEBOOK,
      method: 'popup',
    });
    expect(useAuthStore.getState().authLastProvider).toBe(AUTH_PROVIDER_IDS.FACEBOOK);
    expect(useAuthStore.getState().facebookLoginInProgress).toBe(false);
    expect(useAuthStore.getState().authProviderInProgress).toBe('');
  });

  it('surfaces Facebook configuration errors without clearing the last attempted provider', async () => {
    signInWithFacebook.mockRejectedValue({ code: 'auth/operation-not-allowed' });

    await expect(useAuthStore.getState().loginWithFacebook()).rejects.toEqual({
      code: 'auth/operation-not-allowed',
    });

    expect(useAuthStore.getState().authError).toBe(
      'Facebook sign-in is not configured yet. Enable Facebook in Firebase and Meta, then try again.'
    );
    expect(useAuthStore.getState().authLastProvider).toBe(AUTH_PROVIDER_IDS.FACEBOOK);
    expect(useAuthStore.getState().facebookLoginInProgress).toBe(false);
  });

  it('surfaces native Facebook provider unavailable copy without clearing the last attempted provider', async () => {
    signInWithFacebook.mockRejectedValue({ code: 'auth/native-facebook-unavailable' });

    await expect(useAuthStore.getState().loginWithFacebook()).rejects.toEqual({
      code: 'auth/native-facebook-unavailable',
    });

    expect(useAuthStore.getState().authError).toBe(
      'Facebook sign-in is not ready in the mobile app yet. Continue with Google for native access.'
    );
    expect(useAuthStore.getState().authLastProvider).toBe(AUTH_PROVIDER_IDS.FACEBOOK);
    expect(useAuthStore.getState().facebookLoginInProgress).toBe(false);
  });


  it('sends an email sign-in link and keeps the sent state visible', async () => {
    sendEmailSignInLink.mockResolvedValue({
      mode: 'email_link',
      email: 'user@example.com',
    });

    await useAuthStore.getState().loginWithEmailLink(' user@example.com ');

    expect(sendEmailSignInLink).toHaveBeenCalledWith('user@example.com');
    expect(trackEvent).toHaveBeenCalledWith('login_started', {
      provider: AUTH_PROVIDER_IDS.EMAIL_LINK,
      method: 'email_link_send',
    });
    expect(useAuthStore.getState().emailLinkStatus).toBe('sent');
    expect(useAuthStore.getState().emailLinkEmail).toBe('user@example.com');
    expect(useAuthStore.getState().authLastProvider).toBe(AUTH_PROVIDER_IDS.EMAIL_LINK);
  });

  it('surfaces native email-link provider unavailable copy without sending a link', async () => {
    sendEmailSignInLink.mockRejectedValue({ code: 'auth/native-email-link-unavailable' });

    await expect(useAuthStore.getState().loginWithEmailLink('user@example.com')).rejects.toEqual({
      code: 'auth/native-email-link-unavailable',
    });

    expect(useAuthStore.getState().authError).toBe(
      'Email magic links are not ready in the mobile app yet. Continue with Google for native access.'
    );
    expect(useAuthStore.getState().emailLinkStatus).toBe('failed');
    expect(useAuthStore.getState().emailLinkEmail).toBe('user@example.com');
  });


  it('surfaces email-link rate limits with retry timing', async () => {
    const error = new Error('Please wait 2 minutes before trying again.');
    error.code = 'rate_limit_exceeded';
    error.retryAfterSeconds = 120;
    sendEmailSignInLink.mockRejectedValue(error);

    await expect(useAuthStore.getState().loginWithEmailLink('user@example.com')).rejects.toMatchObject({
      code: 'rate_limit_exceeded',
      retryAfterSeconds: 120,
    });

    expect(useAuthStore.getState().authError).toBe(
      'Please wait 2:00 before requesting another email sign-in link.'
    );
    expect(useAuthStore.getState().emailLinkStatus).toBe('failed');
    expect(useAuthStore.getState().emailLinkEmail).toBe('user@example.com');
    expect(useAuthStore.getState().emailLinkRetryAfterSeconds).toBe(120);
  });

  it('completes an email sign-in link when the current URL is an email link', async () => {
    const user = { uid: 'email-user-1' };
    isCurrentEmailSignInLink.mockReturnValue(true);
    completeEmailLinkSignIn.mockResolvedValue({
      mode: 'email_link',
      email: 'user@example.com',
      user,
    });

    const result = await useAuthStore.getState().loginWithEmailLink('user@example.com');

    expect(completeEmailLinkSignIn).toHaveBeenCalledWith('user@example.com');
    expect(result).toEqual({
      mode: 'email_link',
      email: 'user@example.com',
      user,
    });
    expect(trackEvent).toHaveBeenCalledWith('login_succeeded', {
      provider: AUTH_PROVIDER_IDS.EMAIL_LINK,
      method: 'email_link',
    });
    expect(useAuthStore.getState().emailLinkStatus).toBe('idle');
    expect(useAuthStore.getState().authLoginHandoffActive).toBe(true);
  });

  it('rejects invalid email link addresses before calling Firebase', async () => {
    await expect(useAuthStore.getState().loginWithEmailLink('bad-email')).rejects.toThrow(
      'Invalid email address.'
    );

    expect(sendEmailSignInLink).not.toHaveBeenCalled();
    expect(completeEmailLinkSignIn).not.toHaveBeenCalled();
    expect(useAuthStore.getState().authError).toBe('Enter a valid email address to continue.');
    expect(useAuthStore.getState().emailLinkStatus).toBe('failed');
  });

});
