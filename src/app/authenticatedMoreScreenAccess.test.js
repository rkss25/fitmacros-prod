import { describe, expect, it } from 'vitest';

import {
  AUTHENTICATED_MORE_PATH_BY_SCREEN,
  isBlockedAuthenticatedMoreScreen,
} from './authenticatedMoreScreenAccess';

describe('authenticated More screen access', () => {
  it.each([
    'home',
    'about',
    'features',
    'pricing',
    'articles',
    'roadmap',
    'careers',
    'article:some-slug',
  ])('blocks authenticated marketing screen %s', (screenKey) => {
    expect(isBlockedAuthenticatedMoreScreen(screenKey)).toBe(true);
  });

  it.each([
    'contact',
    'support',
    'feedback',
    'cookies',
    'faq',
    'troubleshooting',
    'delete-account',
    'status',
    'terms',
    'privacy',
    'install-app',
  ])('allows authenticated utility screen %s', (screenKey) => {
    expect(isBlockedAuthenticatedMoreScreen(screenKey)).toBe(false);
    expect(AUTHENTICATED_MORE_PATH_BY_SCREEN[screenKey]).toBeTruthy();
  });

  it('does not block empty screen keys', () => {
    expect(isBlockedAuthenticatedMoreScreen('')).toBe(false);
    expect(isBlockedAuthenticatedMoreScreen(null)).toBe(false);
    expect(isBlockedAuthenticatedMoreScreen(undefined)).toBe(false);
  });
});
