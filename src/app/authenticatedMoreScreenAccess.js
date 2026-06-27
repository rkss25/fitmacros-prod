export const BLOCKED_AUTHENTICATED_MORE_SCREENS = new Set([
  'home',
  'about',
  'features',
  'pricing',
  'articles',
  'roadmap',
  'careers',
]);

export const AUTHENTICATED_MORE_PATH_BY_SCREEN = Object.freeze({
  contact: '/contact',
  support: '/support',
  feedback: '/feedback',
  cookies: '/cookies',
  faq: '/faq',
  troubleshooting: '/troubleshooting',
  'delete-account': '/delete-account',
  status: '/status',
  terms: '/terms',
  privacy: '/privacy',
  'install-app': '/install-app',
});

export function isBlockedAuthenticatedMoreScreen(screenKey) {
  if (!screenKey) return false;
  if (typeof screenKey === 'string' && screenKey.startsWith('article:')) {
    return true;
  }
  return BLOCKED_AUTHENTICATED_MORE_SCREENS.has(screenKey);
}
