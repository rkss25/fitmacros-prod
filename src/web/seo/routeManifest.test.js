import { describe, expect, it } from 'vitest';
import { articleRegistry, getArticlePath } from '../../features/public/articles/articleRegistry.js';
import { WAVE_A_ARTICLE_SLUGS } from '../../features/public/articles/waveAArticles.js';
import { WAVE_B_ARTICLE_SLUGS } from '../../features/public/articles/waveBArticles.js';
import {
  INDEXABLE_PUBLIC_PATHS,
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

  it('registers every public article as a canonical, indexable route', () => {
    for (const article of articleRegistry) {
      const articlePath = getArticlePath(article.slug);
      const route = getSeoRoute(articlePath);

      expect(route).toMatchObject({
        kind: 'public',
        routeRole: 'canonical',
        indexable: true,
        includeInSitemap: true,
        publicScreen: `article:${article.slug}`,
        article,
        lastModified: article.updatedAt,
      });
      expect(route.canonicalUrl).toBe(`https://fitmacros.app${articlePath}`);
      expect(INDEXABLE_PUBLIC_PATHS).toContain(articlePath);
      expect(SITEMAP_PUBLIC_PATHS).toContain(articlePath);
      expect(PUBLIC_ROUTE_SCREEN_MAP[articlePath]).toBe(`article:${article.slug}`);
    }
  });


  it('adds all six Wave A guides as first-class public routes', () => {
    expect(articleRegistry).toHaveLength(16);

    for (const slug of WAVE_A_ARTICLE_SLUGS) {
      const articlePath = getArticlePath(slug);
      const route = getSeoRoute(articlePath);
      expect(route).toMatchObject({
        kind: 'public',
        routeRole: 'canonical',
        indexable: true,
        includeInSitemap: true,
        publicScreen: `article:${slug}`,
        lastModified: '2026-08-24',
      });
      expect(INDEXABLE_PUBLIC_PATHS).toContain(articlePath);
      expect(SITEMAP_PUBLIC_PATHS).toContain(articlePath);
    }
  });

  it('adds all four Wave B guides as first-class public routes', () => {
    expect(articleRegistry).toHaveLength(16);

    for (const slug of WAVE_B_ARTICLE_SLUGS) {
      const articlePath = getArticlePath(slug);
      const route = getSeoRoute(articlePath);
      expect(route).toMatchObject({
        kind: 'public',
        routeRole: 'canonical',
        indexable: true,
        includeInSitemap: true,
        publicScreen: `article:${slug}`,
        lastModified: '2026-08-24',
      });
      expect(INDEXABLE_PUBLIC_PATHS).toContain(articlePath);
      expect(SITEMAP_PUBLIC_PATHS).toContain(articlePath);
    }
  });

  it('registers Methodology as a canonical, indexable public trust route', () => {
    const route = getSeoRoute('/methodology');

    expect(route).toMatchObject({
      kind: 'public',
      routeRole: 'canonical',
      indexable: true,
      includeInSitemap: true,
      publicScreen: 'methodology',
      lastModified: '2026-08-24',
    });
    expect(route.canonicalUrl).toBe('https://fitmacros.app/methodology');
    expect(INDEXABLE_PUBLIC_PATHS).toContain('/methodology');
    expect(SITEMAP_PUBLIC_PATHS).toContain('/methodology');
    expect(PUBLIC_ROUTE_SCREEN_MAP['/methodology']).toBe('methodology');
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
