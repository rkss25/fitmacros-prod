export const primaryProtectedTabs = Object.freeze([
  Object.freeze({ key: 'dashboard', label: 'Today', path: '/today' }),
  Object.freeze({ key: 'history', label: 'History', path: '/history' }),
  Object.freeze({ key: 'quickLog', label: 'Quick Log', path: '/quick-log' }),
  Object.freeze({ key: 'insights', label: 'Insights', path: '/insights' }),
  Object.freeze({ key: 'templates', label: 'Meals', path: '/meals' }),
]);

export const protectedPathByTab = Object.freeze({
  dashboard: '/today',
  history: '/history',
  quickLog: '/quick-log',
  insights: '/insights',
  templates: '/meals',
  profile: '/profile',
  premium: '/premium',
  notifications: '/notifications',
  projectionSimulator: '/projection-simulator',
  admin: '/admin',
  wiki: '/wiki',
});

export const protectedTabByPath = Object.freeze(
  Object.fromEntries(Object.entries(protectedPathByTab).map(([key, path]) => [path, key]))
);

export function getProtectedPathForTab(tabKey = 'dashboard') {
  return protectedPathByTab[tabKey] || protectedPathByTab.dashboard;
}

export function getProtectedTabForPath(pathname = '/today') {
  return protectedTabByPath[pathname] || null;
}
