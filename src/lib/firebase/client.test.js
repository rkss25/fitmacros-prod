import { beforeEach, describe, expect, it, vi } from 'vitest';

const initializeAuthMock = vi.fn();
const getAuthMock = vi.fn(() => ({ name: 'fallback-auth' }));
const browserLocalPersistenceMock = { name: 'browser-local' };
const browserPopupRedirectResolverMock = { name: 'browser-popup-redirect-resolver' };
const browserSessionPersistenceMock = { name: 'browser-session' };
const indexedDBLocalPersistenceMock = { name: 'indexed-db' };
const getIsCapacitorNativeContextMock = vi.fn(() => false);

async function importClientModule() {
  vi.resetModules();

  vi.doMock('firebase/app', () => ({
    initializeApp: vi.fn(() => ({ name: 'firebase-app' })),
  }));

  vi.doMock('firebase/auth', () => ({
    browserLocalPersistence: browserLocalPersistenceMock,
    browserPopupRedirectResolver: browserPopupRedirectResolverMock,
    browserSessionPersistence: browserSessionPersistenceMock,
    connectAuthEmulator: vi.fn(),
    getAuth: getAuthMock,
    indexedDBLocalPersistence: indexedDBLocalPersistenceMock,
    initializeAuth: initializeAuthMock,
  }));

  vi.doMock('firebase/functions', () => ({
    connectFunctionsEmulator: vi.fn(),
    getFunctions: vi.fn(() => ({ name: 'functions' })),
  }));

  vi.doMock('firebase/storage', () => ({
    getStorage: vi.fn(() => ({ name: 'storage' })),
  }));

  vi.doMock('firebase/firestore/lite', () => ({
    connectFirestoreEmulator: vi.fn(),
    initializeFirestore: vi.fn(() => ({ name: 'firestore' })),
    setLogLevel: vi.fn(),
  }));

  vi.doMock('../config/runtimeConfig', () => ({
    assertRuntimeConfig: vi.fn(() => ({
      firebase: {
        config: {
          apiKey: 'test-api-key',
          appId: 'test-app-id',
          authDomain: 'fitmacros-219b1.firebaseapp.com',
          projectId: 'fitmacros-219b1',
        },
        emulatorHost: '127.0.0.1',
        authEmulatorPort: 9099,
        firestoreEmulatorPort: 8080,
        functionsEmulatorPort: 5001,
        functionsRegion: 'us-central1',
        logLevel: 'silent',
        useEmulators: false,
      },
    })),
  }));

  vi.doMock('../pwa/isPwaContext', () => ({
    getIsCapacitorNativeContext: getIsCapacitorNativeContextMock,
  }));

  return import('./client.js');
}

describe('firebase client auth initialization', () => {
  beforeEach(() => {
    initializeAuthMock.mockClear();
    getAuthMock.mockClear();
    getIsCapacitorNativeContextMock.mockReset();
    getIsCapacitorNativeContextMock.mockReturnValue(false);
  });

  it('uses the lightweight Firebase Auth singleton during Vitest setup', async () => {
    await importClientModule();

    expect(getAuthMock).toHaveBeenCalledTimes(1);
    expect(initializeAuthMock).not.toHaveBeenCalled();
  });

  it('restores the browser popup/redirect resolver for web and installed PWA sessions', async () => {
    initializeAuthMock.mockReturnValueOnce({ name: 'web-auth' });

    const clientModule = await importClientModule();
    initializeAuthMock.mockClear();
    getAuthMock.mockClear();

    clientModule.createAuthClient({ name: 'firebase-app' }, { isTestRuntime: false });

    expect(initializeAuthMock).toHaveBeenCalledWith(
      expect.any(Object),
      expect.objectContaining({
        persistence: [
          indexedDBLocalPersistenceMock,
          browserLocalPersistenceMock,
          browserSessionPersistenceMock,
        ],
        popupRedirectResolver: browserPopupRedirectResolverMock,
      })
    );
  });

  it('keeps Capacitor native auth initialization free of browser popup resolver state', async () => {
    getIsCapacitorNativeContextMock.mockReturnValue(true);
    initializeAuthMock.mockReturnValueOnce({ name: 'native-auth' });

    const clientModule = await importClientModule();
    initializeAuthMock.mockClear();
    getAuthMock.mockClear();

    clientModule.createAuthClient({ name: 'firebase-app' }, { isTestRuntime: false });

    expect(initializeAuthMock).toHaveBeenCalledWith(
      expect.any(Object),
      {
        persistence: [indexedDBLocalPersistenceMock, browserLocalPersistenceMock],
      }
    );
    expect(initializeAuthMock.mock.calls[0][1]).not.toHaveProperty(
      'popupRedirectResolver'
    );
  });
});
