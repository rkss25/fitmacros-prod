import { PUBLIC_ROUTE_SCREEN_MAP } from './seo/routeManifest.js';

export const publicRouteMap = {
  ...PUBLIC_ROUTE_SCREEN_MAP,
};

export const appRouteByTab = {
  dashboard: '/today',
  history: '/history',
  quickLog: '/quick-log',
  insights: '/insights',
  more: '/more',
  templates: '/templates',
  profile: '/profile',
  premium: '/premium',
  notifications: '/notifications',
  projectionSimulator: '/projection-simulator',
};

export const appTabByRoute = Object.fromEntries(
  Object.entries(appRouteByTab).map(([tab, path]) => [path, tab])
);

export function getAppTabForPath(pathname = '/') {
  if (pathname === '/') {
    return 'dashboard';
  }

  return appTabByRoute[pathname] || null;
}

export function getRouteForAppTab(tabKey = 'dashboard') {
  return appRouteByTab[tabKey] || appRouteByTab.dashboard;
}
