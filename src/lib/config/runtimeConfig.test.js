import { buildRuntimeConfig, getRuntimeConfigIssues, resolveFirebaseAuthDomain } from './runtimeConfig';

function createBrowserEnvironment({
  hostname = 'fitmacros.app',
  userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36',
  standalone = false,
} = {}) {
  return {
    window: {
      location: {
        hostname,
      },
      navigator: {
        userAgent,
        standalone,
      },
      matchMedia: (query) => ({
        matches: query === '(display-mode: standalone)' ? standalone : false,
      }),
    },
  };
}

describe('runtimeConfig', () => {
  const baseEnv = {
    VITE_APP_ENV: 'production',
    VITE_APP_VERSION: 'test',
    VITE_FIREBASE_API_KEY: 'api-key',
    VITE_FIREBASE_AUTH_DOMAIN: 'fitmacros-219b1.firebaseapp.com',
    VITE_FIREBASE_PROJECT_ID: 'fitmacros-219b1',
    VITE_FIREBASE_STORAGE_BUCKET: 'fitmacros-219b1.appspot.com',
    VITE_FIREBASE_MESSAGING_SENDER_ID: '971086297704',
    VITE_FIREBASE_APP_ID: '1:971086297704:web:test',
  };

  it('keeps the configured Firebase helper domain when no browser hostname exists', () => {
    const config = buildRuntimeConfig(baseEnv, {});

    expect(config.firebase.config.authDomain).toBe(
      'fitmacros-219b1.firebaseapp.com'
    );
  });

  it('keeps normal desktop browser popup sign-in on the Firebase helper domain', () => {
    expect(
      resolveFirebaseAuthDomain(
        baseEnv,
        createBrowserEnvironment({ hostname: 'fitmacros.app' })
      )
    ).toBe('fitmacros-219b1.firebaseapp.com');

    expect(
      resolveFirebaseAuthDomain(
        baseEnv,
        createBrowserEnvironment({ hostname: 'fitmacros.app' })
      )
    ).toBe('fitmacros-219b1.firebaseapp.com');
  });

  it('keeps Safari popup sign-in on the configured Firebase helper domain', () => {
    expect(
      resolveFirebaseAuthDomain(
        baseEnv,
        createBrowserEnvironment({
          hostname: 'fitmacros.app',
          userAgent:
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
        })
      )
    ).toBe('fitmacros-219b1.firebaseapp.com');
  });

  it('keeps installed standalone PWA popup sign-in on the configured Firebase helper domain', () => {
    expect(
      resolveFirebaseAuthDomain(
        baseEnv,
        createBrowserEnvironment({
          hostname: 'fitmacros.app',
          standalone: true,
        })
      )
    ).toBe('fitmacros-219b1.firebaseapp.com');
  });

  it('exposes the optional Firebase email link domain', () => {
    const config = buildRuntimeConfig({
      ...baseEnv,
      VITE_FIREBASE_EMAIL_LINK_DOMAIN: ' fitmacros-219b1.firebaseapp.com ',
    });

    expect(config.firebase.emailLinkDomain).toBe('fitmacros-219b1.firebaseapp.com');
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

  it('requires a production observability sink', () => {
    const missingConfig = buildRuntimeConfig(baseEnv);
    expect(getRuntimeConfigIssues(missingConfig)).toContain(
      'Production builds must configure either VITE_SENTRY_DSN or VITE_OBSERVABILITY_INGEST_URL.'
    );

    const configured = buildRuntimeConfig({
      ...baseEnv,
      VITE_OBSERVABILITY_INGEST_URL: 'https://observability.fitmacros.app/ingest',
    });
    expect(getRuntimeConfigIssues(configured)).not.toContain(
      'Production builds must configure either VITE_SENTRY_DSN or VITE_OBSERVABILITY_INGEST_URL.'
    );
  });
});
