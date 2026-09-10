export const PWA_ALLOWED_PUBLIC_SCREENS = new Set([
  'login',
  'terms',
  'privacy',
  'cookies',
  'delete-account',
  'status',
  'contact',
  'support',
  'faq',
  'troubleshooting',
  'feedback',
  'install-app',
]);

export function isBlockedPwaScreen(screenKey) {
  if (screenKey === null || screenKey === undefined) return true;
  if (typeof screenKey === 'string' && screenKey.startsWith('article:')) {
    return true;
  }
  return !PWA_ALLOWED_PUBLIC_SCREENS.has(screenKey);
}
