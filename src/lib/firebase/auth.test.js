import { beforeEach, describe, expect, it, vi } from 'vitest';

const setCustomParametersMock = vi.fn();
const addFacebookScopeMock = vi.fn();
const signInWithPopupMock = vi.fn();
const signInWithRedirectMock = vi.fn();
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
    addScope: addFacebookScopeMock,
  })),
  GoogleAuthProvider: vi.fn().mockImplementation(() => ({
    setCustomParameters: setCustomParametersMock,
  })),
  getRedirectResult: getRedirectResultMock,
  onAuthStateChanged: onAuthStateChangedMock,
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
      })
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
      })
    );
    expect(result).toEqual({
      mode: 'redirect',
      credential: null,
      user: null,
    });
  });

  it('uses the Facebook provider for popup sign-in', async () => {
    const user = { uid: 'facebook-user-1' };
    signInWithPopupMock.mockResolvedValue({ user });

    const result = await authModule.signInWithFacebook();

    expect(signInWithPopupMock).toHaveBeenCalledWith(
      expect.any(Object),
      expect.objectContaining({
        addScope: addFacebookScopeMock,
      })
    );
    expect(result).toEqual({
      mode: 'popup',
      credential: { user },
      user,
    });
  });

  it('clears pending redirect state before and after sign-out', async () => {
    await authModule.signOutUser();

    expect(clearPendingGoogleRedirectMock).toHaveBeenCalledTimes(2);
    expect(signOutMock).toHaveBeenCalledTimes(1);
  });
});
