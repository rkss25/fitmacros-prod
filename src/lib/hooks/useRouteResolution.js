import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  appRouteByTab,
  getAppTabForPath,
  publicRouteMap,
} from '../../app/routes.config';
import { getNormalizedPath } from '../../app/seo/routeManifest';

const morePathByScreen = {
  about: '/about',
  features: '/features',
  pricing: '/pricing',
  contact: '/contact',
  support: '/support',
  careers: '/careers',
  articles: '/articles',
  roadmap: '/roadmap',
  feedback: '/feedback',
  cookies: '/cookies',
  faq: '/faq',
  troubleshooting: '/troubleshooting',
  'delete-account': '/delete-account',
  status: '/status',
  terms: '/terms',
  privacy: '/privacy',
};

const moreScreenByPath = Object.fromEntries(
  Object.entries(morePathByScreen).map(([screen, path]) => [path, screen])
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
    morePathByScreen[moreContextScreen]
  ) {
    return morePathByScreen[moreContextScreen];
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
      suppressUrlSyncRef.current = false;

      const browserPathname = getNormalizedPath(browserLocation.pathname || '/');
      const rawBrowserPathname = window.location.pathname || '/';
      const browserPublicScreen = publicRouteMap[browserPathname] || null;
      const isPublicPath = browserPathname === '/' || Boolean(browserPublicScreen);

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

    // Authenticated: hydrate tab from URL on first auth (deep link support)
    resetPublicScreen();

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
          ? morePathByScreen[route.moreScreen]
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
      suppressUrlSyncRef.current
    ) {
      return;
    }

    const nextPath = getAuthenticatedPath({
      activeTab,
      moreContextScreen,
    });
    const currentPath = getNormalizedPath(window.location.pathname || '/');

    if (currentPath !== nextPath) {
      syncBrowserLocation(nextPath);
    }
  }, [
    activeTab,
    authReady,
    moreContextScreen,
    syncBrowserLocation,
    userId,
  ]);

  // ── Derived pathname ──
  const pathname = useMemo(() => {
    if (!userId) {
      return browserLocation.pathname || '/';
    }

    return getAuthenticatedPath({ activeTab, moreContextScreen });
  }, [activeTab, browserLocation.pathname, moreContextScreen, userId]);

  return {
    pathname,
    search: browserLocation.search || '',
    pathnamePublicScreen: publicRouteMap[browserLocation.pathname] || null,
    navigatePublicScreen,
    syncBrowserLocation,
  };
}
