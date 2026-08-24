import { afterEach, describe, expect, it } from 'vitest';
import { articleRegistry, getArticlePath } from '../../features/public/articles/articleRegistry.js';
import { applyStructuredData, removeStructuredData } from './structuredData';

describe('structured data', () => {
  afterEach(() => {
    removeStructuredData();
    document.getElementById('fitmacros-jsonld')?.remove();
  });

  it('emits Article and breadcrumb schema for canonical article routes', () => {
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
      url: `https://fitmacros.app${getArticlePath(article.slug)}`,
    });
    expect(breadcrumb.itemListElement).toHaveLength(3);
    expect(breadcrumb.itemListElement[1]).toMatchObject({
      name: 'Articles',
      item: 'https://fitmacros.app/articles',
    });
  });
});
