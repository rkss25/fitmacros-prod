import { describe, expect, it } from 'vitest';
import { articleRegistry, getArticleBySlug } from './articleRegistry.js';
import { getArticleMethodology } from './articleMethodology.js';

const cornerstoneQualityChecks = Object.freeze({
  'how-to-calculate-your-tdee-and-why-most-calculators-get-it-wrong': {
    example: /worked example/i,
    decision: /decision framework/i,
    mistakes: /common mistakes/i,
    uncertainty: /when not to adjust/i,
    product: /how fitmacros interprets tdee/i,
  },
  'how-much-protein-do-you-actually-need-per-day': {
    example: /worked examples/i,
    decision: /decision framework/i,
    mistakes: /common protein-tracking mistakes/i,
    uncertainty: /when not to chase/i,
    product: /how fitmacros approaches protein targets/i,
  },
  'cutting-vs-bulking-vs-maintenance-how-to-choose-and-how-long-to-stay': {
    example: /worked example/i,
    decision: /decision framework/i,
    mistakes: /common phase-selection mistakes/i,
    uncertainty: /when not to switch phases/i,
    product: /how fitmacros handles phase transitions/i,
  },
  'why-most-macro-trackers-quit-in-week-three-and-how-to-not-be-one-of-them': {
    example: /worked example/i,
    decision: /decision framework/i,
    mistakes: /common mistakes/i,
    uncertainty: /when not to push harder/i,
    product: /how fitmacros is designed/i,
  },
  'meal-prep-for-macro-tracking-the-approach-that-actually-saves-time': {
    example: /worked macro example/i,
    decision: /decision framework/i,
    mistakes: /common meal-prep mistakes/i,
    uncertainty: /when not to meal-prep harder/i,
    product: /how fitmacros connects meal prep/i,
  },
  'when-to-adjust-your-targets-and-when-to-stay-the-course': {
    example: /worked example/i,
    decision: /decision framework/i,
    mistakes: /common mistakes/i,
    uncertainty: /when not to act/i,
    product: /how fitmacros decides/i,
  },
});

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

  it('keeps the six cornerstone guides practical, source-aware, and decision-oriented', () => {
    for (const [slug, checks] of Object.entries(cornerstoneQualityChecks)) {
      const article = getArticleBySlug(slug);
      expect(article).not.toBeNull();
      expect(article.introduction?.length).toBeGreaterThan(0);
      expect(article.conclusion?.length).toBeGreaterThan(0);
      expect(article.sourceReferences?.length).toBeGreaterThan(0);

      const headings = article.sections.map((section) => section.heading).join('\n');
      expect(headings).toMatch(checks.example);
      expect(headings).toMatch(checks.decision);
      expect(headings).toMatch(checks.mistakes);
      expect(headings).toMatch(checks.uncertainty);
      expect(headings).toMatch(checks.product);
    }
  });

  it('does not present the week-three title as a universal research threshold', () => {
    const article = getArticleBySlug('why-most-macro-trackers-quit-in-week-three-and-how-to-not-be-one-of-them');
    expect(article.introduction.join(' ')).toMatch(/no good evidence that exactly “week three” is a universal behavioral cliff/i);
  });
});
