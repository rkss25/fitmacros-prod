import { useCallback, useEffect } from 'react';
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

  // Expo Router is the web URL/navigation authority. This effect only mirrors
  // the current canonical pathname into the transitional legacy UI store so
  // the existing AppShell can render the correct feature while it is migrated.
  useEffect(() => {
    if (routerPath === '/onboarding') {
      return;
    }

    const route = resolveLegacyProtectedUiState(routerPath);
    if (!route) {
      return;
    }

    if (route.tab === 'more' && route.moreScreen) {
      if (activeTab !== 'more' || moreContextScreen !== route.moreScreen) {
        openMoreContextScreen(route.moreScreen);
      }
      return;
    }

    if (activeTab !== route.tab) {
      setActiveTab(route.tab);
      return;
    }

    if (moreContextScreen) {
      resetMoreContextScreen();
    }
  }, [
    activeTab,
    moreContextScreen,
    openMoreContextScreen,
    resetMoreContextScreen,
    routerPath,
    setActiveTab,
  ]);

  const navigateToTab = useCallback((tabKey: string) => {
    const nextPath = resolveLegacyProtectedPath({
      activeTab: tabKey,
      moreContextScreen: null,
    });

    if (!nextPath) {
      return;
    }

    if (activeTab !== tabKey) {
      setActiveTab(tabKey);
    }

    if (nextPath !== routerPath) {
      router.push(nextPath as never);
    }
  }, [activeTab, router, routerPath, setActiveTab]);

  const navigateToMoreScreen = useCallback((screenKey: string) => {
    const nextPath = resolveLegacyProtectedPath({
      activeTab: 'more',
      moreContextScreen: screenKey,
    });

    if (!nextPath) {
      return;
    }

    if (activeTab !== 'more' || moreContextScreen !== screenKey) {
      openMoreContextScreen(screenKey);
    }

    if (nextPath !== routerPath) {
      router.push(nextPath as never);
    }
  }, [activeTab, moreContextScreen, openMoreContextScreen, router, routerPath]);

  return {
    pathname: routerPath,
    navigateToTab,
    navigateToMoreScreen,
  } as const;
}
