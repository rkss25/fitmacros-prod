import { describe, expect, it } from 'vitest';

import { resolveRouteIntentFromPathname } from './deepLinkIntent';

describe('route deep-link intent', () => {
  it('preserves canonical protected paths without implementing Phase 2 provider mechanics', () => {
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
    expect(resolveRouteIntentFromPathname('/feedback')).toMatchObject({
      shell: 'protected',
      indexPolicy: 'noindex',
      role: 'protected-context',
    });
    expect(resolveRouteIntentFromPathname('/install-app')).toMatchObject({
      shell: 'protected',
      indexPolicy: 'noindex',
      role: 'protected-context',
    });
  });

  it('does not invent the historically referenced /more URL', () => {
    expect(resolveRouteIntentFromPathname('/more')).toBeNull();
    expect(resolveRouteIntentFromPathname('/(protected)/today')).toBeNull();
  });
});
