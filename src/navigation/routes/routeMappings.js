import { PUBLIC_ROUTE_SCREEN_MAP } from '../../web/seo/routeManifest.js';

const staticPublicRouteMap = {
  ...PUBLIC_ROUTE_SCREEN_MAP,
};

// Proxy that handles both static routes and dynamic /articles/:slug routes
export const publicRouteMap = new Proxy(staticPublicRouteMap, {
  get(target, prop) {
    if (typeof prop === 'string' && prop.startsWith('/articles/') && prop.length > '/articles/'.length) {
      const slug = prop.slice('/articles/'.length);
      return `article:${slug}`;
    }
    return target[prop];
  },
  has(target, prop) {
    if (typeof prop === 'string' && prop.startsWith('/articles/') && prop.length > '/articles/'.length) {
      return true;
    }
    return prop in target;
  },
});

export const ONBOARDING_ROUTE = '/onboarding';
export const ADMIN_ROUTE = '/admin';
export const WIKI_ROUTE = '/wiki';

export const appRouteByTab = {
  dashboard: '/today',
  history: '/history',
  quickLog: '/quick-log',
  insights: '/insights',
  templates: '/meals',
  profile: '/profile',
  premium: '/premium',
  notifications: '/notifications',
  projectionSimulator: '/projection-simulator',
  admin: ADMIN_ROUTE,
  wiki: WIKI_ROUTE,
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
