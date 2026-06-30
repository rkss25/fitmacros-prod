import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const firebaseCredential = { providerId: 'google.com', idToken: 'google-id-token' };
const googleCredentialMock = vi.fn(() => firebaseCredential);
const signInWithCredentialMock = vi.fn();
const nativeSignInWithGoogleMock = vi.fn();
const nativeSignOutMock = vi.fn();
const nativeThenMock = vi.fn();
const authMock = { name: 'firebase-auth' };

vi.mock('firebase/auth', () => ({
  GoogleAuthProvider: {
    credential: googleCredentialMock,
  },
  signInWithCredential: signInWithCredentialMock,
}));

vi.mock('./client', () => ({
  auth: authMock,
}));

vi.mock('@capacitor-firebase/authentication', () => ({
  FirebaseAuthentication: {
    signInWithGoogle: nativeSignInWithGoogleMock,
    signOut: nativeSignOutMock,
    then: nativeThenMock,
  },
}));

const {
  isNativeGoogleAuthContext,
  signInWithNativeGoogle,
  signOutNativeGoogle,
} = await import('./nativeGoogleAuth');

function setCapacitorNative(isNative = true) {
  Object.defineProperty(window, 'Capacitor', {
    configurable: true,
    value: {
      isNativePlatform: vi.fn(() => isNative),
    },
  });
}

describe('native Google auth bridge', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setCapacitorNative(true);
    nativeSignInWithGoogleMock.mockResolvedValue({
      credential: {
        idToken: 'google-id-token',
        accessToken: 'google-access-token',
        providerId: 'google.com',
      },
      user: {
        uid: 'native-layer-user',
      },
    });
    nativeSignOutMock.mockResolvedValue(undefined);
    nativeThenMock.mockImplementation(() => {
      throw new Error('FirebaseAuthentication.then() should not be called');
    });
    signInWithCredentialMock.mockResolvedValue({
      user: {
        uid: 'firebase-js-user',
      },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    Reflect.deleteProperty(window, 'Capacitor');
  });

  it('detects Capacitor native as the native Google auth context', () => {
    expect(isNativeGoogleAuthContext()).toBe(true);
  });

  it('bridges the native Google ID token into Firebase JS Auth without treating the plugin proxy as a thenable', async () => {
    const result = await signInWithNativeGoogle();

    expect(nativeThenMock).not.toHaveBeenCalled();
    expect(nativeSignInWithGoogleMock).toHaveBeenCalledWith({
      skipNativeAuth: true,
    });
    expect(googleCredentialMock).toHaveBeenCalledWith('google-id-token', 'google-access-token');
    expect(signInWithCredentialMock).toHaveBeenCalledWith(authMock, firebaseCredential);
    expect(result).toEqual({
      mode: 'native',
      providerId: 'google.com',
      credential: {
        user: {
          uid: 'firebase-js-user',
        },
      },
      user: {
        uid: 'firebase-js-user',
      },
      nativeCredential: {
        idToken: 'google-id-token',
        accessToken: 'google-access-token',
        providerId: 'google.com',
      },
      nativeUser: {
        uid: 'native-layer-user',
      },
    });
  });

  it('rejects native Google sign-in when Capacitor native runtime is unavailable', async () => {
    setCapacitorNative(false);

    await expect(signInWithNativeGoogle()).rejects.toMatchObject({
      code: 'auth/native-google-not-supported',
    });
    expect(nativeSignInWithGoogleMock).not.toHaveBeenCalled();
  });

  it('surfaces a specific error when native Google returns no ID token', async () => {
    nativeSignInWithGoogleMock.mockResolvedValueOnce({
      credential: {
        providerId: 'google.com',
      },
    });

    await expect(signInWithNativeGoogle()).rejects.toMatchObject({
      code: 'auth/native-google-missing-token',
    });
    expect(signInWithCredentialMock).not.toHaveBeenCalled();
  });

  it('times out native Google sign-in so login UI can reset instead of hanging forever', async () => {
    vi.useFakeTimers();
    nativeSignInWithGoogleMock.mockReturnValueOnce(new Promise(() => {}));

    const resultPromise = expect(signInWithNativeGoogle()).rejects.toMatchObject({
      code: 'auth/native-google-timeout',
    });

    await vi.advanceTimersByTimeAsync(120000);
    await resultPromise;
    expect(signInWithCredentialMock).not.toHaveBeenCalled();

    vi.useRealTimers();
  });


  it('times out Firebase JS credential sign-in after native Google returns a token', async () => {
    vi.useFakeTimers();
    signInWithCredentialMock.mockReturnValueOnce(new Promise(() => {}));

    const resultPromise = expect(signInWithNativeGoogle()).rejects.toMatchObject({
      code: 'auth/native-google-firebase-timeout',
    });

    await vi.advanceTimersByTimeAsync(45000);
    await resultPromise;
    expect(nativeSignInWithGoogleMock).toHaveBeenCalledTimes(1);
    expect(googleCredentialMock).toHaveBeenCalledWith('google-id-token', 'google-access-token');
    expect(signInWithCredentialMock).toHaveBeenCalledWith(authMock, firebaseCredential);

    vi.useRealTimers();
  });

  it('cleans up the native provider session on native logout', async () => {
    const result = await signOutNativeGoogle();

    expect(nativeSignOutMock).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ skipped: false });
  });

  it('skips native provider logout outside Capacitor native runtime', async () => {
    setCapacitorNative(false);

    const result = await signOutNativeGoogle();

    expect(nativeSignOutMock).not.toHaveBeenCalled();
    expect(result).toEqual({ skipped: true });
  });
});
