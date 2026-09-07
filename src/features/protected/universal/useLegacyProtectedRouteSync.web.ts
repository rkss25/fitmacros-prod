import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'expo-router';

import {
  useActiveTab,
  useMoreContextScreen,
  useOpenMoreContextScreenAction,
  useResetMoreContextScreenAction,
  useSetActiveTabAction,
} from '@/stores/uiStore.selectors';

import {
  resolveLegacyProtectedPath,
  resolveLegacyProtectedUiState,
} from './protectedRouteNavigation';

export default function useLegacyProtectedRouteSync(requestedPath = '') {
  const router = useRouter();
  const routerPath = usePathname() || requestedPath || '/today';
  const activeTab = useActiveTab();
  const moreContextScreen = useMoreContextScreen();
  const setActiveTab = useSetActiveTabAction();
  const openMoreContextScreen = useOpenMoreContextScreenAction();
  const resetMoreContextScreen = useResetMoreContextScreenAction();
  const [hydratedPath, setHydratedPath] = useState('');
  const lastProcessedRouterPathRef = useRef('');

  useEffect(() => {
    if (lastProcessedRouterPathRef.current === routerPath) {
      return;
    }
    lastProcessedRouterPathRef.current = routerPath;

    if (routerPath === '/onboarding') {
      setHydratedPath(routerPath);
      return;
    }

    const route = resolveLegacyProtectedUiState(routerPath);
    if (!route) {
      setHydratedPath(routerPath);
      return;
    }

    if (route.tab === 'more' && route.moreScreen) {
      if (activeTab !== 'more' || moreContextScreen !== route.moreScreen) {
        openMoreContextScreen(route.moreScreen);
      }
    } else {
      if (activeTab !== route.tab) {
        setActiveTab(route.tab);
      } else if (moreContextScreen) {
        resetMoreContextScreen();
      }
    }

    setHydratedPath(routerPath);
  }, [
    activeTab,
    moreContextScreen,
    openMoreContextScreen,
    resetMoreContextScreen,
    routerPath,
    setActiveTab,
  ]);

  useEffect(() => {
    if (!hydratedPath || hydratedPath !== routerPath || routerPath === '/onboarding') {
      return;
    }

    const nextPath = resolveLegacyProtectedPath({ activeTab, moreContextScreen });
    if (!nextPath || nextPath === routerPath) {
      return;
    }

    router.push(nextPath as never);
  }, [activeTab, hydratedPath, moreContextScreen, router, routerPath]);

  return {
    pathname: routerPath,
    routeHydrated: routerPath === '/onboarding' || hydratedPath === routerPath,
  } as const;
}
