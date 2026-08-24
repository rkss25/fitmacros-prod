import { afterEach, describe, expect, it } from 'vitest';
import { articleRegistry, getArticlePath } from '../../features/public/articles/articleRegistry.js';
import { applyStructuredData, removeStructuredData } from './structuredData';

describe('structured data', () => {
  afterEach(() => {
    removeStructuredData();
    document.getElementById('fitmacros-jsonld')?.remove();
  });

  it('emits Article dates, truthful organization attribution, and breadcrumbs for canonical article routes', () => {
    const article = articleRegistry[0];
    applyStructuredData(getArticlePath(article.slug));

    const script = document.getElementById('fitmacros-jsonld');
    const payload = JSON.parse(script?.textContent || '{}');
    const articleSchema = payload['@graph']?.find((entry) => entry['@type'] === 'Article');
    const breadcrumb = payload['@graph']?.find((entry) => entry['@type'] === 'BreadcrumbList');

    expect(articleSchema).toMatchObject({
      headline: article.title,
      description: article.excerpt,
      articleSection: article.category,
      datePublished: article.publishedAt,
      dateModified: article.updatedAt,
      url: `https://fitmacros.app${getArticlePath(article.slug)}`,
      author: {
        '@type': 'Organization',
        name: 'fitmacros',
        url: 'https://fitmacros.app/',
      },
      publisher: {
        '@type': 'Organization',
        name: 'fitmacros',
        url: 'https://fitmacros.app/',
      },
    });
    expect(breadcrumb.itemListElement).toHaveLength(3);
    expect(breadcrumb.itemListElement[1]).toMatchObject({
      name: 'Articles',
      item: 'https://fitmacros.app/articles',
    });
  });

  it('emits public breadcrumb schema for Methodology', () => {
    applyStructuredData('/methodology');

    const script = document.getElementById('fitmacros-jsonld');
    const payload = JSON.parse(script?.textContent || '{}');
    const breadcrumb = payload['@graph']?.find((entry) => entry['@type'] === 'BreadcrumbList');

    expect(breadcrumb.itemListElement).toEqual([
      expect.objectContaining({ name: 'Home', item: 'https://fitmacros.app/' }),
      expect.objectContaining({ name: 'Methodology', item: 'https://fitmacros.app/methodology' }),
    ]);
  });
});
