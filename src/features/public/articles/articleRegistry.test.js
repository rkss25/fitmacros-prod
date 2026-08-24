import { describe, expect, it } from 'vitest';
import { articleRegistry, getArticleBySlug } from './articleRegistry.js';
import { getArticleMethodology } from './articleMethodology.js';

describe('public article content contract', () => {
  it('keeps trust metadata complete and relationships valid for every article', () => {
    const seenSlugs = new Set();
    const seenTitles = new Set();

    for (const article of articleRegistry) {
      expect(article.slug).toBeTruthy();
      expect(seenSlugs.has(article.slug)).toBe(false);
      expect(seenTitles.has(article.title)).toBe(false);
      seenSlugs.add(article.slug);
      seenTitles.add(article.title);

      expect(article.publishedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(article.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(article.updatedAt >= article.publishedAt).toBe(true);
      expect(getArticleMethodology(article.methodologyKey)?.href).toBe('/methodology');

      expect(Array.isArray(article.sourceReferences)).toBe(true);
      expect(Array.isArray(article.relatedSlugs)).toBe(true);
      expect(new Set(article.relatedSlugs).size).toBe(article.relatedSlugs.length);
      expect(article.relatedSlugs).not.toContain(article.slug);

      for (const reference of article.sourceReferences) {
        expect(reference).toMatchObject({
          id: expect.any(String),
          title: expect.any(String),
          publisher: expect.any(String),
          year: expect.any(String),
          url: expect.stringMatching(/^https:\/\//),
          supports: expect.any(String),
        });
      }

      for (const relatedSlug of article.relatedSlugs) {
        expect(getArticleBySlug(relatedSlug)).not.toBeNull();
      }
    }
  });
});
