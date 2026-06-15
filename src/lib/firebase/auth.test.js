import { beforeEach, describe, expect, it, vi } from 'vitest';

const setCustomParametersMock = vi.fn();
const signInWithPopupMock = vi.fn();
const signInWithRedirectMock = vi.fn();
const sendSignInLinkToEmailMock = vi.fn();
const signInWithEmailLinkMock = vi.fn();
const isSignInWithEmailLinkMock = vi.fn();
const signOutMock = vi.fn();
const getRedirectResultMock = vi.fn();
const onAuthStateChangedMock = vi.fn();
const authStateReadyMock = vi.fn();
const clearPendingGoogleRedirectMock = vi.fn();
const getGoogleSignInInteractionModeMock = vi.fn();
const hasPendingGoogleRedirectMock = vi.fn();
const markPendingGoogleRedirectMock = vi.fn();
const shouldRetryGoogleSignInWithRedirectMock = vi.fn();

vi.mock('firebase/auth', () => ({
  FacebookAuthProvider: vi.fn().mockImplementation(() => ({
    setCustomParameters: setCustomParametersMock,
  })),
  GoogleAuthProvider: vi.fn().mockImplementation(() => ({
    setCustomParameters: setCustomParametersMock,
  })),
  getRedirectResult: getRedirectResultMock,
  isSignInWithEmailLink: isSignInWithEmailLinkMock,
  onAuthStateChanged: onAuthStateChangedMock,
  sendSignInLinkToEmail: sendSignInLinkToEmailMock,
  signInWithEmailLink: signInWithEmailLinkMock,
  signInWithPopup: signInWithPopupMock,
  signInWithRedirect: signInWithRedirectMock,
  signOut: signOutMock,
}));

vi.mock('./client', () => ({
  auth: {
    currentUser: null,
    authStateReady: authStateReadyMock,
  },
}));

vi.mock('./googleAuthFlow', () => ({
  clearPendingGoogleRedirect: clearPendingGoogleRedirectMock,
  getGoogleSignInInteractionMode: getGoogleSignInInteractionModeMock,
  hasPendingGoogleRedirect: hasPendingGoogleRedirectMock,
  markPendingGoogleRedirect: markPendingGoogleRedirectMock,
  shouldRetryGoogleSignInWithRedirect: shouldRetryGoogleSignInWithRedirectMock,
}));

const authModule = await import('./auth');

describe('firebase auth helpers', () => {
  beforeEach(() => {
    signInWithPopupMock.mockClear();
    signInWithRedirectMock.mockClear();
    sendSignInLinkToEmailMock.mockClear();
    signInWithEmailLinkMock.mockClear();
    isSignInWithEmailLinkMock.mockClear();
    signOutMock.mockClear();
    getRedirectResultMock.mockClear();
    onAuthStateChangedMock.mockClear();
    authStateReadyMock.mockClear();
    clearPendingGoogleRedirectMock.mockClear();
    getGoogleSignInInteractionModeMock.mockClear();
    hasPendingGoogleRedirectMock.mockClear();
    markPendingGoogleRedirectMock.mockClear();
    shouldRetryGoogleSignInWithRedirectMock.mockClear();
    getGoogleSignInInteractionModeMock.mockReturnValue('popup');
    hasPendingGoogleRedirectMock.mockReturnValue(false);
    shouldRetryGoogleSignInWithRedirectMock.mockReturnValue(false);
    authStateReadyMock.mockResolvedValue(undefined);
    signOutMock.mockResolvedValue(undefined);
    sendSignInLinkToEmailMock.mockResolvedValue(undefined);
    signInWithEmailLinkMock.mockResolvedValue({ user: { uid: 'email-user' } });
    isSignInWithEmailLinkMock.mockReturnValue(false);
  });

  it('configures Google sign-in to show the account picker', () => {
    expect(setCustomParametersMock).toHaveBeenCalledWith({
      prompt: 'select_account',
    });
  });

  it('uses the account-picker provider for popup sign-in', async () => {
    const user = { uid: 'user-1' };
    signInWithPopupMock.mockResolvedValue({ user });

    const result = await authModule.signInWithGoogle();

    expect(signInWithPopupMock).toHaveBeenCalledWith(
      expect.any(Object),
      expect.objectContaining({
        setCustomParameters: setCustomParametersMock,
      })
    );
    expect(result).toEqual({
      mode: 'popup',
      credential: { user },
      user,
      provider: 'google',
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
      })
    );
    expect(result).toEqual({
      mode: 'redirect',
      credential: null,
      user: null,
      provider: 'google',
    });
  });



  it('sends an email sign-in link and stores the pending email', async () => {
    const localStorage = {
      setItem: vi.fn(),
      getItem: vi.fn(),
      removeItem: vi.fn(),
    };
    const environment = {
      window: {
        location: { origin: 'https://fitmacros.app', href: 'https://fitmacros.app/login' },
        localStorage,
      },
    };

    const result = await authModule.sendEmailSignInLink(' USER@Example.COM ', environment);

    expect(sendSignInLinkToEmailMock).toHaveBeenCalledWith(
      expect.any(Object),
      'user@example.com',
      { url: 'https://fitmacros.app/login', handleCodeInApp: true }
    );
    expect(localStorage.setItem).toHaveBeenCalledWith(
      'fitmacros.emailSignInAddress',
      'user@example.com'
    );
    expect(result).toEqual({ email: 'user@example.com' });
  });

  it('returns requiresEmail when completing a magic link without stored email', async () => {
    isSignInWithEmailLinkMock.mockReturnValue(true);
    const environment = {
      window: {
        location: { href: 'https://fitmacros.app/login?mode=signIn' },
        localStorage: { getItem: vi.fn(() => ''), removeItem: vi.fn() },
      },
    };

    const result = await authModule.completeEmailSignInLink('', environment);

    expect(result).toEqual({
      mode: 'email_link',
      requiresEmail: true,
      credential: null,
      user: null,
      provider: 'email',
    });
  });

  it('clears pending redirect state before and after sign-out', async () => {
    await authModule.signOutUser();

    expect(clearPendingGoogleRedirectMock).toHaveBeenCalledTimes(2);
    expect(signOutMock).toHaveBeenCalledTimes(1);
  });
});
