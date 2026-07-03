import { describe, expect, it } from 'vitest';
import {
  PROTECTED_ROUTE_PATHS,
  PUBLIC_ROUTE_PATHS,
  PUBLIC_ROUTE_SCREEN_MAP,
  SITEMAP_PUBLIC_PATHS,
  getSeoRoute,
  seoRouteManifest,
} from './routeManifest.js';

describe('route manifest public path exports', () => {
  it('keeps public route path helpers derived from the manifest', () => {
    const manifestPublicPaths = seoRouteManifest
      .filter((route) => route.kind === 'public')
      .map((route) => route.path);

    expect(PUBLIC_ROUTE_PATHS).toEqual(manifestPublicPaths);
  });

  it('includes every public screen route used by the public router', () => {
    expect(PUBLIC_ROUTE_PATHS).toEqual(expect.arrayContaining(Object.keys(PUBLIC_ROUTE_SCREEN_MAP)));
  });

  it('keeps admin protected and out of public SEO surfaces', () => {
    expect(PROTECTED_ROUTE_PATHS).toContain('/admin');
    expect(PUBLIC_ROUTE_PATHS).not.toContain('/admin');
    expect(SITEMAP_PUBLIC_PATHS).not.toContain('/admin');

    const adminRoute = getSeoRoute('/admin');
    expect(adminRoute).toMatchObject({
      kind: 'protected',
      indexable: false,
      includeInSitemap: false,
      appTab: 'admin',
    });
  });

  it('keeps wiki protected and out of public SEO surfaces', () => {
    expect(PROTECTED_ROUTE_PATHS).toContain('/wiki');
    expect(PUBLIC_ROUTE_PATHS).not.toContain('/wiki');
    expect(SITEMAP_PUBLIC_PATHS).not.toContain('/wiki');
    expect(PUBLIC_ROUTE_SCREEN_MAP['/wiki']).toBeUndefined();

    const wikiRoute = getSeoRoute('/wiki');
    expect(wikiRoute).toMatchObject({
      kind: 'protected',
      indexable: false,
      includeInSitemap: false,
      appTab: 'wiki',
      robots: 'noindex, nofollow, noarchive',
    });
  });
});
