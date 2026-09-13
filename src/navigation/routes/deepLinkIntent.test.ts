import { describe, expect, it } from 'vitest';

import { resolveRouteIntentFromPathname, resolveRouteIntentFromUrl } from './deepLinkIntent';

describe('route deep-link intent', () => {
  it('preserves canonical protected paths', () => {
    expect(resolveRouteIntentFromPathname('/today?date=2026-09-07')).toEqual({
      pathname: '/today',
      shell: 'protected',
      indexPolicy: 'noindex',
      role: 'protected-canonical',
    });
  });

  it('preserves public article path intent as an indexable public route', () => {
    expect(resolveRouteIntentFromPathname('/articles/protein-targets#summary')).toEqual({
      pathname: '/articles/protein-targets',
      shell: 'public',
      indexPolicy: 'indexable',
      role: 'public-article',
    });
  });

  it('keeps runtime-only protected context routes noindex', () => {
    expect(resolveRouteIntentFromPathname('/feedback')).toMatchObject({ shell: 'protected', indexPolicy: 'noindex', role: 'protected-context' });
    expect(resolveRouteIntentFromPathname('/install-app')).toMatchObject({ shell: 'protected', indexPolicy: 'noindex', role: 'protected-context' });
  });

  it('resolves canonical HTTPS universal links without changing route semantics', () => {
    expect(resolveRouteIntentFromUrl('https://fitmacros.app/today?date=2026-09-12')).toMatchObject({ pathname: '/today', shell: 'protected' });
    expect(resolveRouteIntentFromUrl('https://www.fitmacros.app/articles/protein-targets')).toMatchObject({ pathname: '/articles/protein-targets', shell: 'public' });
  });

  it('resolves the approved native schemes for development, preview, and production', () => {
    expect(resolveRouteIntentFromUrl('fitmacros://today')).toMatchObject({ pathname: '/today' });
    expect(resolveRouteIntentFromUrl('fitmacros-dev://profile')).toMatchObject({ pathname: '/profile' });
    expect(resolveRouteIntentFromUrl('fitmacros-preview://history')).toMatchObject({ pathname: '/history' });
  });

  it('rejects external hosts and historically invalid route paths', () => {
    expect(resolveRouteIntentFromUrl('https://example.com/today')).toBeNull();
    expect(resolveRouteIntentFromPathname('/more')).toBeNull();
    expect(resolveRouteIntentFromPathname('/(protected)/today')).toBeNull();
  });
});
