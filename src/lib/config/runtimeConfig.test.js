import { buildRuntimeConfig, resolveFirebaseAuthDomain } from './runtimeConfig';

describe('runtimeConfig', () => {
  const baseEnv = {
    VITE_APP_ENV: 'staging',
    VITE_APP_VERSION: 'test',
    VITE_FIREBASE_API_KEY: 'api-key',
    VITE_FIREBASE_AUTH_DOMAIN: 'fitmacros-219b1.firebaseapp.com',
    VITE_FIREBASE_PROJECT_ID: 'fitmacros-219b1',
    VITE_FIREBASE_STORAGE_BUCKET: 'fitmacros-219b1.firebasestorage.app',
    VITE_FIREBASE_MESSAGING_SENDER_ID: '971086297704',
    VITE_FIREBASE_APP_ID: '1:971086297704:web:test',
  };

  it('keeps the configured Firebase helper domain when no browser hostname exists', () => {
    const config = buildRuntimeConfig(baseEnv, {});

    expect(config.firebase.config.authDomain).toBe(
      'fitmacros-219b1.firebaseapp.com'
    );
  });

  it('uses the current deployed fitmacros domain as the Firebase auth domain', () => {
    expect(
      resolveFirebaseAuthDomain(baseEnv, {
        window: {
          location: {
            hostname: 'staging.fitmacros.app',
          },
        },
      })
    ).toBe('staging.fitmacros.app');

    expect(
      resolveFirebaseAuthDomain(baseEnv, {
        window: {
          location: {
            hostname: 'fitmacros.app',
          },
        },
      })
    ).toBe('fitmacros.app');
  });

  it('keeps preview domains on the configured Firebase helper domain', () => {
    expect(
      resolveFirebaseAuthDomain(baseEnv, {
        window: {
          location: {
            hostname:
              'fitmacros-beta-k6y7ckmg3-ronelkssanchez-9389s-projects.vercel.app',
          },
        },
      })
    ).toBe('fitmacros-219b1.firebaseapp.com');
  });
});
