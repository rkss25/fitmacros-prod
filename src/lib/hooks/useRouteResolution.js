import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  ONBOARDING_ROUTE,
  appRouteByTab,
  getAppTabForPath,
  publicRouteMap,
} from '../../legacy-app/routes.config';
import { AUTHENTICATED_MORE_PATH_BY_SCREEN } from '../../legacy-app/authenticatedMoreScreenAccess';
import { getNormalizedPath } from '../../legacy-app/seo/routeManifest';
import { isBlockedPwaScreen } from '../pwa/pwaRouteGate';
import { useRuntimeStore } from '../../stores/runtimeStore';

const moreScreenByPath = Object.fromEntries(
  Object.entries(AUTHENTICATED_MORE_PATH_BY_SCREEN).map(([screen, path]) => [path, screen])
);

function readBrowserLocation() {
  if (typeof window === 'undefined') {
    return { pathname: '/', search: '' };
  }

  return {
    pathname: getNormalizedPath(window.location.pathname || '/'),
    search: window.location.search || '',
  };
}

function getAuthenticatedPath({ activeTab, moreContextScreen }) {
  if (
    activeTab === 'more' &&
    moreContextScreen &&
    AUTHENTICATED_MORE_PATH_BY_SCREEN[moreContextScreen]
  ) {
    return AUTHENTICATED_MORE_PATH_BY_SCREEN[moreContextScreen];
  }

  return appRouteByTab[activeTab] || appRouteByTab.dashboard;
}

/**
 * Resolve what tab/screen should be active based on a browser pathname.
 * Returns { tab, moreScreen } or null if the path is not an authenticated route.
 */
function resolveAuthenticatedRoute(pathname) {
  const normalized = getNormalizedPath(pathname || '/');

  // Check if it maps directly to an app tab
  const tab = getAppTabForPath(normalized);
  if (tab) {
    return { tab, moreScreen: null };
  }

  // Check if it's a "more" context screen (e.g., /about, /faq)
  const moreScreen = moreScreenByPath[normalized];
  if (moreScreen) {
    return { tab: 'more', moreScreen };
  }

  return null;
}

/**
 * Apply a resolved route to the Zustand store.
 */
function applyRouteToStore({
  tab,
  moreScreen,
  activeTab,
  moreContextScreen,
  setActiveTab,
  openMoreContextScreen,
  resetMoreContextScreen,
}) {
  if (tab === 'more' && moreScreen) {
    if (activeTab !== 'more' || moreContextScreen !== moreScreen) {
      openMoreContextScreen(moreScreen);
    }
    return;
  }

  if (tab === 'more') {
    if (activeTab !== 'more') {
      setActiveTab('more');
    }
    if (moreContextScreen !== null) {
      resetMoreContextScreen();
    }
    return;
  }

  if (tab && tab !== activeTab) {
    setActiveTab(tab);
  }
}

export default function useRouteResolution({
  authReady,
  userId,
  isOnboardingComplete = false,
  profileKnown = true,
  activeTab,
  moreContextScreen,
  setActiveTab,
  openMoreContextScreen,
  resetMoreContextScreen,
  setPublicScreen,
  resetPublicScreen,
}) {
  const [browserLocation, setBrowserLocation] = useState(readBrowserLocation);
  const didPopStateRef = useRef(false);
  const hasHydratedRef = useRef(false);
  const lastHydratedUserIdRef = useRef('');
  const lastOnboardingCompleteRef = useRef(null);
  const suppressUrlSyncRef = useRef(false);

  // ── Listen for browser back/forward ──
  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    const handlePopState = () => {
      didPopStateRef.current = true;
      setBrowserLocation(readBrowserLocation());
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // ── Core URL manipulation ──
  const syncBrowserLocation = useCallback((nextPath = null, options = {}) => {
    if (typeof window === 'undefined') {
      return;
    }

    const resolvedPath =
      nextPath ||
      `${getNormalizedPath(window.location.pathname || '/')}${window.location.search}${window.location.hash}`;

    const currentPath = `${getNormalizedPath(window.location.pathname || '/')}${window.location.search}${window.location.hash}`;

    if (resolvedPath === currentPath) {
      return;
    }

    const historyMethod = options.replace ? 'replaceState' : 'pushState';
    window.history[historyMethod]({}, '', resolvedPath);
    setBrowserLocation(readBrowserLocation());
  }, []);

  const navigatePublicScreen = useCallback(
    (nextPath, options = {}) => {
      if (!nextPath || typeof window === 'undefined') {
        return;
      }

      syncBrowserLocation(nextPath, options);
    },
    [syncBrowserLocation]
  );

  // ── Auth state changes: hydrate from URL or reset to public ──
  useEffect(() => {
    if (!authReady) {
      return;
    }

    // Guest: resolve public screen from URL
    if (!userId) {
      hasHydratedRef.current = false;
      lastHydratedUserIdRef.current = '';
      lastOnboardingCompleteRef.current = null;
      suppressUrlSyncRef.current = false;

      const browserPathname = getNormalizedPath(browserLocation.pathname || '/');
      const rawBrowserPathname = window.location.pathname || '/';
      const browserPublicScreen = publicRouteMap[browserPathname] || null;
      const isPublicPath = browserPathname === '/' || Boolean(browserPublicScreen);
      const isPwaContext = useRuntimeStore.getState().isPwaContext === true;

      if (isPwaContext && (!isPublicPath || isBlockedPwaScreen(browserPublicScreen))) {
        setPublicScreen('login');
        syncBrowserLocation('/login', { replace: true });
        return;
      }

      setPublicScreen(browserPublicScreen);

      if (!isPublicPath) {
        syncBrowserLocation('/', { replace: true });
        return;
      }

      if (rawBrowserPathname !== browserPathname) {
        syncBrowserLocation(
          `${browserPathname}${window.location.search}${window.location.hash}`,
          { replace: true }
        );
      }
      return;
    }

    // Authenticated: keep incomplete onboarding users on the dedicated route.
    resetPublicScreen();

    if (lastOnboardingCompleteRef.current !== isOnboardingComplete) {
      hasHydratedRef.current = false;
      lastOnboardingCompleteRef.current = isOnboardingComplete;
    }

    // Do not redirect to /onboarding until we have a confirmed profile read.
    // While profileKnown=false, the onboarding status is genuinely unknown —
    // acting on isOnboardingComplete=false would incorrectly route an already-
    // onboarded user into the onboarding flow during bootstrap.
    if (!profileKnown) {
      return;
    }

    if (!isOnboardingComplete) {
      lastHydratedUserIdRef.current = userId;
      hasHydratedRef.current = true;
      suppressUrlSyncRef.current = false;

      if (getNormalizedPath(window.location.pathname || '/') !== ONBOARDING_ROUTE) {
        syncBrowserLocation(ONBOARDING_ROUTE, { replace: true });
      }
      return;
    }

    // Authenticated + onboarded: hydrate tab from URL on first auth (deep link support)
    if (
      !hasHydratedRef.current ||
      lastHydratedUserIdRef.current !== userId
    ) {
      lastHydratedUserIdRef.current = userId;
      hasHydratedRef.current = true;

      const route = resolveAuthenticatedRoute(browserLocation.pathname);

      if (route) {
        // URL maps to a valid authenticated route — restore it
        suppressUrlSyncRef.current = true;
        applyRouteToStore({
          ...route,
          activeTab,
          moreContextScreen,
          setActiveTab,
          openMoreContextScreen,
          resetMoreContextScreen,
        });

        // After applying, ensure URL is clean (no trailing slashes etc.)
        const expectedPath = route.moreScreen
          ? AUTHENTICATED_MORE_PATH_BY_SCREEN[route.moreScreen]
          : appRouteByTab[route.tab] || appRouteByTab.dashboard;

        if (getNormalizedPath(window.location.pathname) !== expectedPath) {
          syncBrowserLocation(expectedPath, { replace: true });
        }

        // Release sync suppression after a tick (let the store update propagate)
        requestAnimationFrame(() => {
          suppressUrlSyncRef.current = false;
        });
      } else {
        // URL doesn't match any authenticated route — redirect to dashboard
        suppressUrlSyncRef.current = false;
        if (activeTab !== 'dashboard') {
          setActiveTab('dashboard');
        }
        syncBrowserLocation(appRouteByTab.dashboard, { replace: true });
      }
    }
  }, [
    activeTab,
    authReady,
    browserLocation.pathname,
    isOnboardingComplete,
    profileKnown,
    moreContextScreen,
    openMoreContextScreen,
    resetMoreContextScreen,
    resetPublicScreen,
    setActiveTab,
    setPublicScreen,
    syncBrowserLocation,
    userId,
  ]);

  // ── Browser back/forward: update store from URL ──
  useEffect(() => {
    if (!authReady || !userId || !didPopStateRef.current) {
      return;
    }

    didPopStateRef.current = false;

    if (!isOnboardingComplete && profileKnown) {
      suppressUrlSyncRef.current = false;
      syncBrowserLocation(ONBOARDING_ROUTE, { replace: true });
      return;
    }

    suppressUrlSyncRef.current = true;

    const route = resolveAuthenticatedRoute(browserLocation.pathname);

    if (route) {
      applyRouteToStore({
        ...route,
        activeTab,
        moreContextScreen,
        setActiveTab,
        openMoreContextScreen,
        resetMoreContextScreen,
      });
    } else {
      // Popped to a non-authenticated route (e.g., public page while logged in)
      // Redirect to dashboard
      setActiveTab('dashboard');
      syncBrowserLocation(appRouteByTab.dashboard, { replace: true });
    }

    requestAnimationFrame(() => {
      suppressUrlSyncRef.current = false;
    });
  }, [
    activeTab,
    authReady,
    browserLocation.pathname,
    isOnboardingComplete,
    profileKnown,
    moreContextScreen,
    openMoreContextScreen,
    resetMoreContextScreen,
    setActiveTab,
    syncBrowserLocation,
    userId,
  ]);

  // ── Store → URL sync: keep URL in sync with tab changes ──
  useEffect(() => {
    if (
      !authReady ||
      !userId ||
      typeof window === 'undefined' ||
      !hasHydratedRef.current ||
      didPopStateRef.current ||
      suppressUrlSyncRef.current ||
      // Don't sync to /onboarding until we know for sure the profile is incomplete.
      (!profileKnown && !isOnboardingComplete)
    ) {
      return;
    }

    const nextPath = isOnboardingComplete
      ? getAuthenticatedPath({
          activeTab,
          moreContextScreen,
        })
      : ONBOARDING_ROUTE;
    const currentPath = getNormalizedPath(window.location.pathname || '/');

    if (currentPath !== nextPath) {
      syncBrowserLocation(nextPath, { replace: !isOnboardingComplete });
    }
  }, [
    activeTab,
    authReady,
    isOnboardingComplete,
    profileKnown,
    moreContextScreen,
    syncBrowserLocation,
    userId,
  ]);

  // ── Derived pathname ──
  const pathname = useMemo(() => {
    if (!userId) {
      return browserLocation.pathname || '/';
    }

    // While profile is still loading, don't commit to /onboarding —
    // fall through to the authenticated path derivation instead.
    if (!isOnboardingComplete && profileKnown) {
      return ONBOARDING_ROUTE;
    }

    return getAuthenticatedPath({ activeTab, moreContextScreen });
  }, [
    activeTab,
    browserLocation.pathname,
    isOnboardingComplete,
    profileKnown,
    moreContextScreen,
    userId,
  ]);

  return {
    pathname,
    search: browserLocation.search || '',
    pathnamePublicScreen: publicRouteMap[browserLocation.pathname] || null,
    navigatePublicScreen,
    syncBrowserLocation,
  };
}
