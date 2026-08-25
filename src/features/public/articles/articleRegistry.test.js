import { describe, expect, it } from 'vitest';
import { articleRegistry, getArticleBySlug } from './articleRegistry.js';
import { getArticleMethodology } from './articleMethodology.js';
import {
  ARTICLE_DECISION_GUIDE_SLUGS,
  ARTICLE_START_HERE_SLUGS,
  articlePillars,
  getArticlePillar,
  groupArticlesByPillar,
} from './articlePillars.js';
import { WAVE_A_ARTICLE_SLUGS, waveAArticles } from './waveAArticles.js';
import { WAVE_B_ARTICLE_SLUGS, waveBArticles } from './waveBArticles.js';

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


const waveAQualityChecks = Object.freeze({
  'how-to-tell-whether-your-calorie-target-is-wrong-or-your-execution-is-inconsistent': {
    example: /worked example/i,
    decision: /decision framework/i,
    uncertainty: /what would change the conclusion/i,
    mistakes: /common mistakes/i,
    hold: /when not to act/i,
    product: /how fitmacros separates plan quality from execution quality/i,
  },
  'why-incomplete-food-logging-should-lower-confidence-not-count-as-failed-adherence': {
    example: /worked example/i,
    decision: /decision framework/i,
    uncertainty: /what would change the conclusion/i,
    mistakes: /common mistakes/i,
    hold: /when not to act/i,
    product: /how fitmacros handles logging reliability/i,
  },
  'how-to-read-a-weight-trend-without-overreacting-to-daily-scale-changes': {
    example: /worked example/i,
    decision: /decision framework/i,
    uncertainty: /what would change the conclusion/i,
    mistakes: /common mistakes/i,
    hold: /when not to act/i,
    product: /how fitmacros interprets weight evidence/i,
  },
  'manual-macro-targets-vs-calculator-recommendations-when-each-makes-sense': {
    example: /worked example/i,
    decision: /decision framework/i,
    uncertainty: /what would change the conclusion/i,
    mistakes: /common mistakes/i,
    hold: /when not to act/i,
    product: /how fitmacros preserves target ownership/i,
  },
  'what-observed-tdee-means-and-when-you-should-not-trust-it-yet': {
    example: /worked example/i,
    decision: /decision framework/i,
    uncertainty: /what would change the conclusion/i,
    mistakes: /common mistakes/i,
    hold: /when not to act/i,
    product: /how fitmacros guards observed tdee/i,
  },
  'why-historical-targets-matter-when-reviewing-old-food-logs': {
    example: /worked example/i,
    decision: /decision framework/i,
    uncertainty: /what would change the conclusion/i,
    mistakes: /common mistakes/i,
    hold: /when not to act/i,
    product: /how fitmacros preserves historical target context/i,
  },
});


const waveBQualityChecks = Object.freeze({
  'plateau-water-weight-or-logging-noise-what-to-check-before-changing-calories': /how fitmacros distinguishes plateau from noise/i,
  'protein-is-on-target-but-calories-are-not-how-macro-crowding-happens': /how fitmacros interprets macro tradeoffs/i,
  'how-to-build-repeat-meals-without-eating-the-exact-same-thing-every-day': /how fitmacros supports repeat meals/i,
  'a-30-day-macro-review-what-to-look-at-before-changing-your-plan': /how fitmacros approaches a 30-day review/i,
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
      expect(getArticlePillar(article.pillarKey)).not.toBeNull();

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

  it('publishes the six reviewed Wave A guides with distinct purpose and curated relationships', () => {
    expect(waveAArticles).toHaveLength(6);
    expect(waveAArticles.map((article) => article.slug)).toEqual(WAVE_A_ARTICLE_SLUGS);
    expect(articleRegistry).toHaveLength(16);

    const waveATitles = new Set();
    for (const article of waveAArticles) {
      const checks = waveAQualityChecks[article.slug];
      expect(checks).toBeTruthy();
      expect(waveATitles.has(article.title)).toBe(false);
      waveATitles.add(article.title);
      expect(article.introduction?.length).toBeGreaterThan(0);
      expect(article.conclusion?.length).toBeGreaterThan(0);
      expect(article.sourceReferences?.length).toBeGreaterThan(0);
      expect(article.relatedSlugs?.length).toBeGreaterThanOrEqual(2);

      const headings = article.sections.map((section) => section.heading).join('\n');
      expect(headings).toMatch(checks.example);
      expect(headings).toMatch(checks.decision);
      expect(headings).toMatch(checks.uncertainty);
      expect(headings).toMatch(checks.mistakes);
      expect(headings).toMatch(checks.hold);
      expect(headings).toMatch(checks.product);
    }
  });

  it('publishes the four reviewed Wave B guides with practical decision structure', () => {
    expect(waveBArticles).toHaveLength(4);
    expect(waveBArticles.map((article) => article.slug)).toEqual(WAVE_B_ARTICLE_SLUGS);
    expect(articleRegistry).toHaveLength(16);

    for (const article of waveBArticles) {
      expect(waveBQualityChecks[article.slug]).toBeTruthy();
      expect(article.introduction?.length).toBeGreaterThan(0);
      expect(article.conclusion?.length).toBeGreaterThan(0);
      expect(article.sourceReferences?.length).toBeGreaterThan(0);
      expect(article.relatedSlugs?.length).toBeGreaterThanOrEqual(2);

      const headings = article.sections.map((section) => section.heading).join('\n');
      expect(headings).toMatch(/worked example/i);
      expect(headings).toMatch(/decision framework/i);
      expect(headings).toMatch(/what would change the conclusion/i);
      expect(headings).toMatch(/common mistakes/i);
      expect(headings).toMatch(/when not to act/i);
      expect(headings).toMatch(waveBQualityChecks[article.slug]);
    }
  });

  it('groups every guide into one approved pillar and keeps both curated reading paths valid', () => {
    const groups = groupArticlesByPillar(articleRegistry);
    expect(groups).toHaveLength(articlePillars.length);
    expect(groups.every((group) => group.articles.length > 0)).toBe(true);
    expect(groups.flatMap((group) => group.articles)).toHaveLength(articleRegistry.length);

    for (const slug of [...ARTICLE_START_HERE_SLUGS, ...ARTICLE_DECISION_GUIDE_SLUGS]) {
      expect(getArticleBySlug(slug)).not.toBeNull();
    }
  });

  it('does not present the week-three title as a universal research threshold', () => {
    const article = getArticleBySlug('why-most-macro-trackers-quit-in-week-three-and-how-to-not-be-one-of-them');
    expect(article.introduction.join(' ')).toMatch(/no good evidence that exactly “week three” is a universal behavioral cliff/i);
  });
});
