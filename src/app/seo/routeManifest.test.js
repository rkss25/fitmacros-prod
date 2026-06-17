import { describe, expect, it } from 'vitest';
import { PUBLIC_ROUTE_PATHS, PUBLIC_ROUTE_SCREEN_MAP, seoRouteManifest } from './routeManifest.js';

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
});
