import { describe, expect, it } from 'vitest';

import { isBlockedPwaScreen } from './pwaRouteGate';

describe('PWA public route gate', () => {
  it.each([null, undefined])('blocks unresolved screen key %s', (screenKey) => {
    expect(isBlockedPwaScreen(screenKey)).toBe(true);
  });

  it.each([
    'login',
    'contact',
    'terms',
    'privacy',
    'cookies',
    'delete-account',
    'status',
    'support',
    'faq',
    'troubleshooting',
    'feedback',
    'install-app',
  ])('allows utility screen %s', (screenKey) => {
    expect(isBlockedPwaScreen(screenKey)).toBe(false);
  });

  it.each([
    'about',
    'features',
    'pricing',
    'articles',
    'roadmap',
    'careers',
    'article:some-slug',
  ])('blocks marketing screen %s', (screenKey) => {
    expect(isBlockedPwaScreen(screenKey)).toBe(true);
  });
});
