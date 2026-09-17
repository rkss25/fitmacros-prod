export const primaryProtectedTabs = Object.freeze([
  Object.freeze({ key: 'dashboard', label: 'Today', path: '/today', routeName: 'today', icon: 'today' }),
  Object.freeze({ key: 'history', label: 'History', path: '/history', routeName: 'history', icon: 'history' }),
  Object.freeze({ key: 'quickLog', label: 'Log', path: '/quick-log', routeName: 'quick-log', icon: 'log' }),
  Object.freeze({ key: 'insights', label: 'Insights', path: '/insights', routeName: 'insights', icon: 'insights' }),
  Object.freeze({ key: 'templates', label: 'Meals', path: '/meals', routeName: 'meals', icon: 'meals' }),
]);

export const protectedNativeStackScreens = Object.freeze([
  Object.freeze({ label: 'Profile', path: '/profile', routeName: 'profile' }),
  Object.freeze({ label: 'Premium', path: '/premium', routeName: 'premium' }),
  Object.freeze({ label: 'Notifications', path: '/notifications', routeName: 'notifications' }),
  Object.freeze({ label: 'Projection Simulator', path: '/projection-simulator', routeName: 'projection-simulator' }),
  Object.freeze({ label: 'Feedback', path: '/feedback', routeName: 'feedback' }),
  Object.freeze({ label: 'Install fitmacros', path: '/install-app', routeName: 'install-app' }),
  Object.freeze({ label: 'Admin', path: '/admin', routeName: 'admin' }),
  Object.freeze({ label: 'Wiki', path: '/wiki', routeName: 'wiki' }),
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
