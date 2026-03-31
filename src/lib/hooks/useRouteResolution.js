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
  feedback: '/feedback',
  cookies: '/cookies',
  faq: '/faq',
  troubleshooting: '/troubleshooting',
  'delete-account': '/delete-account',
  status: '/status',
  terms: '/terms',
  privacy: '/privacy',
};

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

function applyAuthenticatedPathToStore({
  pathname,
  activeTab,
  moreContextScreen,
  setActiveTab,
  openMoreContextScreen,
  resetMoreContextScreen,
}) {
  const browserPublicScreen = publicRouteMap[pathname] || null;

  if (browserPublicScreen === 'login' || browserPublicScreen === 'features' || browserPublicScreen === 'pricing') {
    if (activeTab !== 'dashboard' || moreContextScreen !== null) {
      setActiveTab('dashboard');
    }
    return false;
  }

  if (browserPublicScreen) {
    if (activeTab !== 'more' || moreContextScreen !== browserPublicScreen) {
      openMoreContextScreen(browserPublicScreen);
    }
    return true;
  }

  const browserTab = getAppTabForPath(pathname);
  if (!browserTab) {
    if (activeTab !== 'dashboard') {
      setActiveTab('dashboard');
    }
    return false;
  }

  if (browserTab === 'more') {
    if (activeTab !== 'more') {
      setActiveTab('more');
      return true;
    }

    if (moreContextScreen !== null) {
      resetMoreContextScreen();
    }

    return true;
  }

  if (browserTab !== activeTab) {
    setActiveTab(browserTab);
  }

  return true;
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
  const hasHydratedAuthenticatedRouteRef = useRef(false);
  const lastHydratedUserIdRef = useRef('');
  const nextSyncModeRef = useRef(null);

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

  useEffect(() => {
    if (!authReady) {
      return;
    }

    if (!userId) {
      hasHydratedAuthenticatedRouteRef.current = false;
      lastHydratedUserIdRef.current = '';
      nextSyncModeRef.current = null;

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

    resetPublicScreen();

    if (
      !hasHydratedAuthenticatedRouteRef.current ||
      lastHydratedUserIdRef.current !== userId
    ) {
      lastHydratedUserIdRef.current = userId;
      hasHydratedAuthenticatedRouteRef.current = true;
      const matchedPath = applyAuthenticatedPathToStore({
        pathname: browserLocation.pathname || '/',
        activeTab,
        moreContextScreen,
        setActiveTab,
        openMoreContextScreen,
        resetMoreContextScreen,
      });
      nextSyncModeRef.current =
        matchedPath && (browserLocation.pathname || '/') === '/' ? 'replace' : matchedPath ? null : 'replace';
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

  useEffect(() => {
    if (!authReady || !userId || !didPopStateRef.current) {
      return;
    }

    didPopStateRef.current = false;
    applyAuthenticatedPathToStore({
      pathname: browserLocation.pathname || '/',
      activeTab,
      moreContextScreen,
      setActiveTab,
      openMoreContextScreen,
      resetMoreContextScreen,
    });
  }, [
    activeTab,
    authReady,
    browserLocation.pathname,
    moreContextScreen,
    openMoreContextScreen,
    resetMoreContextScreen,
    setActiveTab,
    userId,
  ]);

  useEffect(() => {
    if (
      !authReady ||
      !userId ||
      typeof window === 'undefined' ||
      !hasHydratedAuthenticatedRouteRef.current ||
      didPopStateRef.current
    ) {
      return;
    }

    const nextPath = getAuthenticatedPath({
      activeTab,
      moreContextScreen,
    });
    const currentPath = `${getNormalizedPath(window.location.pathname || '/')}${window.location.search}${window.location.hash}`;

    if (currentPath !== nextPath) {
      const replace = nextSyncModeRef.current === 'replace';
      nextSyncModeRef.current = null;
      syncBrowserLocation(nextPath, { replace });
    }
  }, [
    activeTab,
    authReady,
    moreContextScreen,
    syncBrowserLocation,
    userId,
  ]);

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
