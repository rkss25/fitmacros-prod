import { describe, expect, it } from 'vitest';
import { articleRegistry, getArticlePath } from '../../features/public/articles/articleRegistry.js';

import { ADMIN_ROUTE, WIKI_ROUTE, appRouteByTab, getAppTabForPath, getRouteForAppTab, publicRouteMap } from './routeMappings';

describe('app route config', () => {
  it('registers admin as a protected app route', () => {
    expect(ADMIN_ROUTE).toBe('/admin');
    expect(appRouteByTab.admin).toBe('/admin');
    expect(getAppTabForPath('/admin')).toBe('admin');
    expect(getRouteForAppTab('admin')).toBe('/admin');
  });

  it('registers wiki as a protected hidden app route', () => {
    expect(WIKI_ROUTE).toBe('/wiki');
    expect(appRouteByTab.wiki).toBe('/wiki');
    expect(getAppTabForPath('/wiki')).toBe('wiki');
    expect(getRouteForAppTab('wiki')).toBe('/wiki');
  });

  it('maps canonical article URLs to their public article screens', () => {
    for (const article of articleRegistry) {
      expect(publicRouteMap[getArticlePath(article.slug)]).toBe(`article:${article.slug}`);
    }
  });

  it('does not expose admin or wiki through the public route map', () => {
    expect(publicRouteMap['/admin']).toBeUndefined();
    expect(publicRouteMap['/wiki']).toBeUndefined();
  });
});
