import { beforeEach, describe, expect, it, vi } from 'vitest';

const setCustomParametersMock = vi.fn();
const addFacebookScopeMock = vi.fn();
const signInWithPopupMock = vi.fn();
const signInWithRedirectMock = vi.fn();
const signOutMock = vi.fn();
const signInWithCredentialMock = vi.fn();
const googleCredentialMock = vi.fn();
const browserPopupRedirectResolverMock = { name: 'browser-popup-redirect-resolver' };
const getRedirectResultMock = vi.fn();
const isSignInWithEmailLinkMock = vi.fn();
const fetchMock = vi.fn();
const signInWithEmailLinkMock = vi.fn();
const onAuthStateChangedMock = vi.fn();
const authStateReadyMock = vi.fn();
const clearPendingGoogleRedirectMock = vi.fn();
const getGoogleSignInInteractionModeMock = vi.fn();
const hasPendingGoogleRedirectMock = vi.fn();
const markPendingGoogleRedirectMock = vi.fn();
const shouldRetryGoogleSignInWithRedirectMock = vi.fn();

vi.mock('firebase/auth', () => {
  const GoogleAuthProviderMock = vi.fn().mockImplementation(() => ({
    setCustomParameters: setCustomParametersMock,
  }));
  GoogleAuthProviderMock.credential = googleCredentialMock;

  return {
    FacebookAuthProvider: vi.fn().mockImplementation(() => ({
      addScope: addFacebookScopeMock,
    })),
    GoogleAuthProvider: GoogleAuthProviderMock,
    browserPopupRedirectResolver: browserPopupRedirectResolverMock,
  getRedirectResult: getRedirectResultMock,
  isSignInWithEmailLink: isSignInWithEmailLinkMock,
  onAuthStateChanged: onAuthStateChangedMock,
  signInWithEmailLink: signInWithEmailLinkMock,
  signInWithPopup: signInWithPopupMock,
  signInWithRedirect: signInWithRedirectMock,
    signOut: signOutMock,
    signInWithCredential: signInWithCredentialMock,
  };
});

vi.mock('./client', () => ({
  auth: {
    currentUser: null,
    authStateReady: authStateReadyMock,
  },
  appRuntimeConfig: {
    firebase: {
      config: { projectId: 'fitmacros-219b1' },
      functionsRegion: 'us-central1',
      useEmulators: false,
      emulatorHost: '127.0.0.1',
      functionsEmulatorPort: 5001,
    },
  },
}));


vi.mock('../pwa/isPwaContext', () => ({
  getIsCapacitorNativeContext: vi.fn(() => false),
  getIsPwaContext: vi.fn(() => false),
}));

vi.mock('./nativeGoogleAuth', () => ({
  signInWithNativeGoogle: vi.fn(),
  signOutNativeGoogle: vi.fn(() => Promise.resolve({ skipped: true })),
}));

vi.mock('./googleAuthFlow', () => ({
  clearPendingGoogleRedirect: clearPendingGoogleRedirectMock,
  getGoogleSignInInteractionMode: getGoogleSignInInteractionModeMock,
  hasPendingGoogleRedirect: hasPendingGoogleRedirectMock,
  markPendingGoogleRedirect: markPendingGoogleRedirectMock,
  shouldRetryGoogleSignInWithRedirect: shouldRetryGoogleSignInWithRedirectMock,
}));

const { getIsCapacitorNativeContext, getIsPwaContext } = await import('../pwa/isPwaContext');
const { signInWithNativeGoogle, signOutNativeGoogle } = await import('./nativeGoogleAuth');
const authModule = await import('./auth');

describe('firebase auth helpers', () => {
  beforeEach(() => {
    signInWithPopupMock.mockClear();
    signInWithRedirectMock.mockClear();
    signOutMock.mockClear();
    signInWithCredentialMock.mockClear();
    googleCredentialMock.mockClear();
    getRedirectResultMock.mockClear();
    onAuthStateChangedMock.mockClear();
    authStateReadyMock.mockClear();
    isSignInWithEmailLinkMock.mockClear();
    fetchMock.mockClear();
    signInWithEmailLinkMock.mockClear();
    clearPendingGoogleRedirectMock.mockClear();
    getGoogleSignInInteractionModeMock.mockClear();
    hasPendingGoogleRedirectMock.mockClear();
    markPendingGoogleRedirectMock.mockClear();
    shouldRetryGoogleSignInWithRedirectMock.mockClear();
    getIsCapacitorNativeContext.mockReturnValue(false);
    getIsPwaContext.mockReturnValue(false);
    signInWithNativeGoogle.mockReset();
    signInWithNativeGoogle.mockResolvedValue({ mode: 'native', user: { uid: 'native-user-1' } });
    signOutNativeGoogle.mockReset();
    signOutNativeGoogle.mockResolvedValue({ skipped: true });
    getGoogleSignInInteractionModeMock.mockReturnValue('popup');
    hasPendingGoogleRedirectMock.mockReturnValue(false);
    shouldRetryGoogleSignInWithRedirectMock.mockReturnValue(false);
    authStateReadyMock.mockResolvedValue(undefined);
    signOutMock.mockResolvedValue(undefined);
    isSignInWithEmailLinkMock.mockReturnValue(false);
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ message: 'Email sign-in link sent.' }) });
    vi.stubGlobal('fetch', fetchMock);
    signInWithEmailLinkMock.mockResolvedValue({ user: { uid: 'email-user-1' } });
    window.localStorage.clear();
    window.history.replaceState({}, '', '/login');
  });

  it('configures Google sign-in to show the account picker', () => {
    expect(setCustomParametersMock).toHaveBeenCalledWith({
      prompt: 'select_account',
    });
  });

  it('configures Facebook sign-in to request email access', () => {
    expect(addFacebookScopeMock).toHaveBeenCalledWith('email');
  });

  it('uses the account-picker provider for popup sign-in', async () => {
    const user = { uid: 'user-1' };
    signInWithPopupMock.mockResolvedValue({ user });

    const result = await authModule.signInWithGoogle();

    expect(signInWithPopupMock).toHaveBeenCalledWith(
      expect.any(Object),
      expect.objectContaining({
        setCustomParameters: setCustomParametersMock,
      }),
      browserPopupRedirectResolverMock
    );
    expect(result).toEqual({
      mode: 'popup',
      credential: { user },
      user,
    });
  });

  it('uses the account-picker provider for redirect sign-in', async () => {
    getGoogleSignInInteractionModeMock.mockReturnValue('redirect');
    signInWithRedirectMock.mockResolvedValue(undefined);

    const result = await authModule.signInWithGoogle();

    expect(markPendingGoogleRedirectMock).toHaveBeenCalledTimes(1);
    expect(signInWithRedirectMock).toHaveBeenCalledWith(
      expect.any(Object),
      expect.objectContaining({
        setCustomParameters: setCustomParametersMock,
      }),
      browserPopupRedirectResolverMock
    );
    expect(result).toEqual({
      mode: 'redirect',
      credential: null,
      user: null,
    });
  });


  it('uses the native Google bridge inside Capacitor instead of popup or redirect', async () => {
    getIsCapacitorNativeContext.mockReturnValue(true);
    const nativeResult = { mode: 'native', user: { uid: 'native-user-1' } };
    signInWithNativeGoogle.mockResolvedValue(nativeResult);

    const result = await authModule.signInWithGoogle();

    expect(clearPendingGoogleRedirectMock).toHaveBeenCalledTimes(1);
    expect(signInWithNativeGoogle).toHaveBeenCalledTimes(1);
    expect(signInWithPopupMock).not.toHaveBeenCalled();
    expect(signInWithRedirectMock).not.toHaveBeenCalled();
    expect(result).toBe(nativeResult);
  });

  it('reports native as the preferred Google sign-in method inside Capacitor', () => {
    getIsCapacitorNativeContext.mockReturnValue(true);

    expect(authModule.getPreferredGoogleSignInMethod()).toBe('native');
  });

  it('uses the Facebook provider for popup sign-in', async () => {
    const user = { uid: 'facebook-user-1' };
    signInWithPopupMock.mockResolvedValue({ user });

    const result = await authModule.signInWithFacebook();

    expect(signInWithPopupMock).toHaveBeenCalledWith(
      expect.any(Object),
      expect.objectContaining({
        addScope: addFacebookScopeMock,
      }),
      browserPopupRedirectResolverMock
    );
    expect(result).toEqual({
      mode: 'popup',
      credential: { user },
      user,
    });
  });


  it('keeps Facebook popup sign-in callable inside Capacitor for exploratory native testing', async () => {
    getIsCapacitorNativeContext.mockReturnValue(true);
    const user = { uid: 'native-facebook-test-user' };
    signInWithPopupMock.mockResolvedValue({ user });

    const result = await authModule.signInWithFacebook();

    expect(signInWithPopupMock).toHaveBeenCalledWith(
      expect.any(Object),
      expect.objectContaining({
        addScope: addFacebookScopeMock,
      }),
      browserPopupRedirectResolverMock
    );
    expect(result).toEqual({
      mode: 'popup',
      credential: { user },
      user,
    });
  });


  it('sends a Firebase email sign-in link and stores the pending email', async () => {
    const result = await authModule.sendEmailSignInLink(' user@example.com ');

    expect(fetchMock).toHaveBeenCalledWith(
      'https://us-central1-fitmacros-219b1.cloudfunctions.net/requestEmailSignInLink',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: expect.any(String),
      })
    );
    const [, fetchOptions] = fetchMock.mock.calls.at(-1);
    expect(JSON.parse(fetchOptions.body)).toEqual({
      email: 'user@example.com',
      continueUrl: expect.stringContaining('/login'),
    });
    expect(result).toEqual({
      mode: 'email_link',
      email: 'user@example.com',
    });
    expect(authModule.getPendingEmailLinkEmail()).toBe('user@example.com');
  });

  it('marks the email-link return URL when sending from an installed PWA context', async () => {
    getIsPwaContext.mockReturnValue(true);
    await authModule.sendEmailSignInLink('user@example.com');

    expect(fetchMock).toHaveBeenCalledWith(
      'https://us-central1-fitmacros-219b1.cloudfunctions.net/requestEmailSignInLink',
      expect.objectContaining({
        body: expect.any(String),
      })
    );
    const [, fetchOptions] = fetchMock.mock.calls.at(-1);
    expect(JSON.parse(fetchOptions.body)).toEqual({
      email: 'user@example.com',
      continueUrl: 'https://fitmacros.app/login?source=pwa_email_link',
    });
  });

  it('uses the production HTTPS login return URL when sending an email link inside Capacitor', async () => {
    getIsCapacitorNativeContext.mockReturnValue(true);
    getIsPwaContext.mockReturnValue(true);

    await authModule.sendEmailSignInLink('user@example.com');

    expect(fetchMock).toHaveBeenCalledWith(
      'https://us-central1-fitmacros-219b1.cloudfunctions.net/requestEmailSignInLink',
      expect.objectContaining({
        body: expect.any(String),
      })
    );
    const [, fetchOptions] = fetchMock.mock.calls.at(-1);
    expect(JSON.parse(fetchOptions.body)).toEqual({
      email: 'user@example.com',
      continueUrl: 'https://fitmacros.app/login?source=native_email_link',
    });
  });


  it('surfaces backend email-link rate limit metadata', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 429,
      json: async () => ({
        code: 'rate_limit_exceeded',
        error: 'Please wait 2 minutes before trying again.',
        retryAfterSeconds: 120,
        retryAfterMs: 120000,
      }),
    });

    await expect(authModule.sendEmailSignInLink('user@example.com')).rejects.toMatchObject({
      code: 'rate_limit_exceeded',
      message: 'Please wait 2 minutes before trying again.',
      retryAfterSeconds: 120,
      retryAfterMs: 120000,
    });
    expect(authModule.getPendingEmailLinkEmail()).toBe('');
  });

  it('returns a needs-email result when completing an email link without stored email', async () => {
    isSignInWithEmailLinkMock.mockReturnValue(true);

    const result = await authModule.completePendingEmailLinkSignIn(
      'https://fitmacros.app/login?mode=signIn&oobCode=abc'
    );

    expect(result).toEqual({
      mode: 'email_link',
      needsEmail: true,
    });
    expect(signInWithEmailLinkMock).not.toHaveBeenCalled();
  });

  it('completes an email link with the stored pending email', async () => {
    const user = { uid: 'email-user-1' };
    isSignInWithEmailLinkMock.mockReturnValue(true);
    signInWithEmailLinkMock.mockResolvedValue({ user });
    await authModule.sendEmailSignInLink('user@example.com');

    const result = await authModule.completePendingEmailLinkSignIn(
      'https://fitmacros.app/login?mode=signIn&oobCode=abc'
    );

    expect(signInWithEmailLinkMock).toHaveBeenCalledWith(
      expect.any(Object),
      'user@example.com',
      'https://fitmacros.app/login?mode=signIn&oobCode=abc'
    );
    expect(result).toEqual({
      mode: 'email_link',
      credential: { user },
      user,
      email: 'user@example.com',
    });
    expect(authModule.getPendingEmailLinkEmail()).toBe('');
  });

  it('clears pending redirect state before and after sign-out', async () => {
    await authModule.signOutUser();

    expect(clearPendingGoogleRedirectMock).toHaveBeenCalledTimes(2);
    expect(signOutMock).toHaveBeenCalledTimes(1);
    expect(signOutNativeGoogle).toHaveBeenCalledTimes(1);
  });
});
