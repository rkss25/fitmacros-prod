export const publicRouteMap = {
  '/terms': 'terms',
  '/privacy': 'privacy',
  '/about': 'about',
  '/contact': 'contact',
  '/support': 'support',
  '/careers': 'careers',
  '/feedback': 'feedback',
  '/cookies': 'cookies',
  '/faq': 'faq',
  '/troubleshooting': 'troubleshooting',
  '/delete-account': 'delete-account',
  '/status': 'status',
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
