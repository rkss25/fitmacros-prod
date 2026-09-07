import { describe, expect, it } from 'vitest';

import {
  ARTICLE_ROUTE_PATTERN,
  AUTH_ROUTE_PATHS,
  ONBOARDING_ROUTE_PATHS,
  PROTECTED_CANONICAL_PATHS,
  PROTECTED_CONTEXT_PATHS,
  PUBLIC_INDEXABLE_STATIC_PATHS,
  PUBLIC_UTILITY_PATHS,
  STATIC_ROUTE_DEFINITIONS,
  getStaticRouteDefinition,
  isArticleRoutePath,
  normalizeRoutePathname,
} from './routeContract';

describe('universal route contract', () => {
  it('preserves the complete static Expo route surface without exposing route-group segments', () => {
    expect(STATIC_ROUTE_DEFINITIONS).toHaveLength(32);
    expect(new Set(STATIC_ROUTE_DEFINITIONS.map((route) => route.path)).size).toBe(32);
    expect(STATIC_ROUTE_DEFINITIONS.every((route) => !route.path.includes('('))).toBe(true);
    expect(ARTICLE_ROUTE_PATTERN).toBe('/articles/[slug]');
  });

  it('preserves public, utility, auth, onboarding and protected indexing boundaries', () => {
    expect(PUBLIC_INDEXABLE_STATIC_PATHS).toHaveLength(13);
    expect(PUBLIC_UTILITY_PATHS).toEqual(['/faq', '/troubleshooting', '/status', '/delete-account']);
    expect(AUTH_ROUTE_PATHS).toEqual(['/login']);
    expect(ONBOARDING_ROUTE_PATHS).toEqual(['/onboarding']);
    expect(PROTECTED_CANONICAL_PATHS).toEqual([
      '/today',
      '/history',
      '/quick-log',
      '/insights',
      '/profile',
      '/premium',
      '/notifications',
      '/projection-simulator',
      '/meals',
      '/admin',
      '/wiki',
    ]);
    expect(PROTECTED_CONTEXT_PATHS).toEqual(['/feedback', '/install-app']);

    expect(
      STATIC_ROUTE_DEFINITIONS
        .filter((route) => route.shell !== 'public' || route.role === 'public-utility')
        .every((route) => route.indexPolicy === 'noindex'),
    ).toBe(true);
  });

  it('normalizes path-only navigation input without inventing an external URL parser', () => {
    expect(normalizeRoutePathname('/today/?date=2026-09-07#entry')).toBe('/today');
    expect(normalizeRoutePathname('/articles/example/')).toBe('/articles/example');
    expect(normalizeRoutePathname('https://fitmacros.app/today')).toBeNull();
    expect(normalizeRoutePathname('//example.com/today')).toBeNull();
  });

  it('recognizes static and dynamic article path shapes while rejecting /more', () => {
    expect(getStaticRouteDefinition('/today')?.role).toBe('protected-canonical');
    expect(isArticleRoutePath('/articles/a-real-slug')).toBe(true);
    expect(isArticleRoutePath('/articles')).toBe(false);
    expect(getStaticRouteDefinition('/more')).toBeNull();
  });
});
