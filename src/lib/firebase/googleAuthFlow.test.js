import {
  clearPendingGoogleRedirect,
  getGoogleSignInInteractionMode,
  hasPendingGoogleRedirect,
  isLikelyAndroidChromeMobile,
  isLikelyEmbeddedWebView,
  isLikelyMobileDevice,
  isLocalDevelopmentPreviewHost,
  getBlockedGoogleAuthBrowserGuidance,
  isLikelyDesktopSafari,
  isLikelyPopupFragileGoogleAuthBrowser,
  markPendingGoogleRedirect,
  shouldBlockGoogleAuthInCurrentBrowser,
  shouldPreferRedirectForGoogleAuth,
  shouldRetryGoogleSignInWithRedirect,
} from './googleAuthFlow';

describe('googleAuthFlow', () => {
  function createEnvironment({
    userAgent = '',
    standalone = false,
    displayModeStandalone = false,
    hostname = '',
    capacitorNative = false,
  } = {}) {
    const storage = new Map();

    return {
      navigator: {
        userAgent,
        standalone,
      },
      window: {
        location: {
          hostname,
        },
        matchMedia: (query) => ({
          matches:
            query === '(display-mode: standalone)'
              ? displayModeStandalone
              : false,
        }),
        sessionStorage: {
          getItem: (key) => storage.get(`session:${key}`) ?? null,
          setItem: (key, value) => storage.set(`session:${key}`, value),
          removeItem: (key) => storage.delete(`session:${key}`),
        },
        Capacitor: {
          isNativePlatform: () => capacitorNative,
        },
        localStorage: {
          getItem: (key) => storage.get(`local:${key}`) ?? null,
          setItem: (key, value) => storage.set(`local:${key}`, value),
          removeItem: (key) => storage.delete(`local:${key}`),
        },
      },
    };
  }

  it('keeps popup for iPhone Safari instead of same-tab redirect', () => {
    const environment = createEnvironment({
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1',
    });

    expect(isLikelyPopupFragileGoogleAuthBrowser(environment)).toBe(true);
    expect(shouldPreferRedirectForGoogleAuth(environment)).toBe(false);
    expect(getGoogleSignInInteractionMode(environment)).toBe('popup');
  });

  it('keeps popup for mobile Safari user agents on local development preview hosts', () => {
    const environment = createEnvironment({
      hostname: 'fitmacrosv1-xigs--5173--4c73681d.local-credentialless.webcontainer.io',
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1',
    });

    expect(isLikelyMobileDevice(environment)).toBe(true);
    expect(isLocalDevelopmentPreviewHost(environment)).toBe(true);
    expect(isLikelyPopupFragileGoogleAuthBrowser(environment)).toBe(true);
    expect(shouldPreferRedirectForGoogleAuth(environment)).toBe(false);
    expect(getGoogleSignInInteractionMode(environment)).toBe('popup');
  });

  it('keeps popup for Android Chrome mobile on deployed hosts', () => {
    const environment = createEnvironment({
      userAgent:
        'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.6367.82 Mobile Safari/537.36',
    });

    expect(isLikelyMobileDevice(environment)).toBe(true);
    expect(isLikelyAndroidChromeMobile(environment)).toBe(true);
    expect(isLikelyPopupFragileGoogleAuthBrowser(environment)).toBe(false);
    expect(shouldPreferRedirectForGoogleAuth(environment)).toBe(false);
    expect(getGoogleSignInInteractionMode(environment)).toBe('popup');
  });

  it('keeps popup for Android Chrome mobile on local development preview hosts', () => {
    const environment = createEnvironment({
      hostname: 'fitmacrosv1-xigs--5173--4c73681d.local-credentialless.webcontainer.io',
      userAgent:
        'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.6367.82 Mobile Safari/537.36',
    });

    expect(isLikelyMobileDevice(environment)).toBe(true);
    expect(isLikelyAndroidChromeMobile(environment)).toBe(true);
    expect(isLocalDevelopmentPreviewHost(environment)).toBe(true);
    expect(shouldPreferRedirectForGoogleAuth(environment)).toBe(false);
    expect(getGoogleSignInInteractionMode(environment)).toBe('popup');
  });


  it('keeps popup for iPhone Chrome on deployed hosts', () => {
    const environment = createEnvironment({
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/124.0.6367.82 Mobile/15E148 Safari/604.1',
    });

    expect(isLikelyMobileDevice(environment)).toBe(true);
    expect(isLikelyPopupFragileGoogleAuthBrowser(environment)).toBe(false);
    expect(shouldPreferRedirectForGoogleAuth(environment)).toBe(false);
    expect(getGoogleSignInInteractionMode(environment)).toBe('popup');
  });

  it('keeps popup mode calculation separate from embedded webview blocking', () => {
    const environment = createEnvironment({
      userAgent:
        'Mozilla/5.0 (Linux; Android 14; Pixel 8 Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/124.0.0.0 Mobile Safari/537.36',
    });

    expect(isLikelyEmbeddedWebView(environment)).toBe(true);
    expect(isLikelyPopupFragileGoogleAuthBrowser(environment)).toBe(true);
    expect(getGoogleSignInInteractionMode(environment)).toBe('popup');
  });


  it('blocks Google sign-in inside iPhone in-app browsers and shows Safari guidance', () => {
    const environment = createEnvironment({
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 321.1.0.0.0',
    });

    expect(isLikelyEmbeddedWebView(environment)).toBe(true);
    expect(shouldBlockGoogleAuthInCurrentBrowser(environment)).toBe(true);
    expect(getBlockedGoogleAuthBrowserGuidance(environment)).toContain('Safari');
  });

  it('blocks Google sign-in inside Android in-app browsers and shows Chrome guidance', () => {
    const environment = createEnvironment({
      userAgent:
        'Mozilla/5.0 (Linux; Android 14; Pixel 8 Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/124.0.0.0 Mobile Safari/537.36',
    });

    expect(isLikelyEmbeddedWebView(environment)).toBe(true);
    expect(shouldBlockGoogleAuthInCurrentBrowser(environment)).toBe(true);
    expect(getBlockedGoogleAuthBrowserGuidance(environment)).toContain('Chrome');
  });


  it('allows Google sign-in inside Capacitor native because native auth owns that path', () => {
    const environment = createEnvironment({
      capacitorNative: true,
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148',
    });

    expect(isLikelyEmbeddedWebView(environment)).toBe(true);
    expect(shouldBlockGoogleAuthInCurrentBrowser(environment)).toBe(false);
    expect(getBlockedGoogleAuthBrowserGuidance(environment)).toBe('');
  });

  it('keeps popup for desktop Safari instead of same-tab redirect', () => {
    const environment = createEnvironment({
      userAgent:
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15',
    });

    expect(isLikelyMobileDevice(environment)).toBe(false);
    expect(isLikelyDesktopSafari(environment)).toBe(true);
    expect(isLikelyPopupFragileGoogleAuthBrowser(environment)).toBe(true);
    expect(shouldPreferRedirectForGoogleAuth(environment)).toBe(false);
    expect(getGoogleSignInInteractionMode(environment)).toBe('popup');
  });

  it('uses redirect for installed standalone PWA windows', () => {
    const environment = createEnvironment({
      standalone: true,
      displayModeStandalone: true,
      userAgent:
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    });

    expect(isLikelyPopupFragileGoogleAuthBrowser(environment)).toBe(true);
    expect(shouldPreferRedirectForGoogleAuth(environment)).toBe(true);
    expect(getGoogleSignInInteractionMode(environment)).toBe('redirect');
  });


  it('keeps popup for installed standalone PWA windows on local development preview hosts', () => {
    const environment = createEnvironment({
      standalone: true,
      displayModeStandalone: true,
      hostname: 'fitmacrosv1-xigs--5173--4c73681d.local-credentialless.webcontainer.io',
      userAgent:
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    });

    expect(isLikelyPopupFragileGoogleAuthBrowser(environment)).toBe(true);
    expect(isLocalDevelopmentPreviewHost(environment)).toBe(true);
    expect(shouldPreferRedirectForGoogleAuth(environment)).toBe(false);
    expect(getGoogleSignInInteractionMode(environment)).toBe('popup');
  });


  it('keeps popup for standard desktop Chrome', () => {
    const environment = createEnvironment({
      userAgent:
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    });

    expect(isLikelyMobileDevice(environment)).toBe(false);
    expect(isLikelyPopupFragileGoogleAuthBrowser(environment)).toBe(false);
    expect(shouldPreferRedirectForGoogleAuth(environment)).toBe(false);
    expect(getGoogleSignInInteractionMode(environment)).toBe('popup');
  });


  it('keeps popup for standard desktop Chrome on deployed fitmacros hosts', () => {
    const environment = createEnvironment({
      hostname: 'staging.fitmacros.app',
      userAgent:
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36',
    });

    expect(isLikelyMobileDevice(environment)).toBe(false);
    expect(isLikelyPopupFragileGoogleAuthBrowser(environment)).toBe(false);
    expect(shouldPreferRedirectForGoogleAuth(environment)).toBe(false);
    expect(getGoogleSignInInteractionMode(environment)).toBe('popup');
  });

  it('tracks pending redirect state in session storage', () => {
    const environment = createEnvironment();

    expect(hasPendingGoogleRedirect(environment)).toBe(false);

    markPendingGoogleRedirect(environment);
    expect(hasPendingGoogleRedirect(environment)).toBe(true);

    clearPendingGoogleRedirect(environment);
    expect(hasPendingGoogleRedirect(environment)).toBe(false);
  });


  it('keeps redirect pending state cleanup available for legacy redirect returns', () => {
    const environment = createEnvironment();

    markPendingGoogleRedirect(environment);
    environment.window.sessionStorage.removeItem('fitmacros.googleAuthRedirectPending');

    expect(hasPendingGoogleRedirect(environment)).toBe(true);

    clearPendingGoogleRedirect(environment);
    expect(hasPendingGoogleRedirect(environment)).toBe(false);
  });

  it('does not silently retry popup failures with same-tab redirect', () => {
    expect(
      shouldRetryGoogleSignInWithRedirect({
        code: 'auth/popup-blocked',
      })
    ).toBe(false);

    expect(
      shouldRetryGoogleSignInWithRedirect({
        code: 'auth/web-storage-unsupported',
      })
    ).toBe(false);

    expect(
      shouldRetryGoogleSignInWithRedirect({
        code: 'auth/popup-closed-by-user',
      })
    ).toBe(false);
  });
});

// FILE: /src/lib/firebase/googleAuthFlow.test.js
