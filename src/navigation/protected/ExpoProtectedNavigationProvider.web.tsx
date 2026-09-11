import { useEffect, useMemo, type PropsWithChildren } from 'react';
import { usePathname, useRouter } from 'expo-router';

import { ProtectedNavigationProvider } from './ProtectedNavigationContext';
import { AUTHENTICATED_MORE_PATH_BY_SCREEN } from './authenticatedMoreRoutes';
import {
  getProtectedPathForTab,
  getProtectedTabForPath,
  primaryProtectedTabs,
} from './protectedNavigationConfig';

type AuthenticatedMoreScreenKey = keyof typeof AUTHENTICATED_MORE_PATH_BY_SCREEN;

export default function ExpoProtectedNavigationProvider({ children }: PropsWithChildren) {
  const router = useRouter();
  const pathname = usePathname() || '/today';
  const activeTab = getProtectedTabForPath(pathname) || 'dashboard';

  useEffect(() => {
    const prefetch = (router as typeof router & { prefetch?: (href: string) => void }).prefetch;
    if (typeof prefetch !== 'function') return;

    for (const tab of primaryProtectedTabs) {
      if (tab.path !== pathname) {
        prefetch.call(router, tab.path);
      }
    }
  }, [pathname, router]);

  const value = useMemo(() => Object.freeze({
    activeTab,
    navigateToTab(tabKey: string) {
      const path = getProtectedPathForTab(tabKey);
      if (path !== pathname) {
        router.push(path as never);
      }
    },
    navigateToMoreScreen(screenKey: AuthenticatedMoreScreenKey) {
      const path = AUTHENTICATED_MORE_PATH_BY_SCREEN[screenKey];
      if (path && path !== pathname) {
        router.push(path as never);
      }
    },
  }), [activeTab, pathname, router]);

  return (
    <ProtectedNavigationProvider value={value}>
      {children}
    </ProtectedNavigationProvider>
  );
}
