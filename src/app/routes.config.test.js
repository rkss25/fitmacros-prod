import { describe, expect, it } from 'vitest';

import { ADMIN_ROUTE, appRouteByTab, getAppTabForPath, getRouteForAppTab, publicRouteMap } from './routes.config';

describe('app route config', () => {
  it('registers admin as a protected app route', () => {
    expect(ADMIN_ROUTE).toBe('/admin');
    expect(appRouteByTab.admin).toBe('/admin');
    expect(getAppTabForPath('/admin')).toBe('admin');
    expect(getRouteForAppTab('admin')).toBe('/admin');
  });

  it('does not expose admin through the public route map', () => {
    expect(publicRouteMap['/admin']).toBeUndefined();
  });
});
