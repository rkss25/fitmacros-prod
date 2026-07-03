import { beforeEach, describe, expect, it } from 'vitest';

import {
  clearPublicContentCache,
  getGrowthPageContent,
  getPublicFooterContent,
  getPublicInfoPage,
  getPublicInfoPageForPath,
  getPublicPageContent,
} from './publicContentRuntime';

describe('publicContentRuntime', () => {
  beforeEach(() => {
    clearPublicContentCache();
  });

  it('returns cached public info pages without leaking object mutations across reads', () => {
    const firstResult = getPublicInfoPage('about');
    firstResult.sections[0].title = 'Changed locally';

    const secondResult = getPublicInfoPage('about');

    expect(secondResult.sections[0].title).toBe('Why fitmacros exists');
  });

  it('resolves public info pages by pathname', () => {
    const result = getPublicInfoPageForPath('/support');

    expect(result?.title).toBe('Support Center');
  });

  it('returns public marketing page content through the shared cache runtime', () => {
    const result = getPublicPageContent('faq');

    expect(result?.title).toBe('Frequently asked questions');
  });

  it('returns footer content through the metadata-safe cache scope', () => {
    const footerContent = getPublicFooterContent();

    expect(footerContent.companyLinks).toHaveLength(5);
    expect(footerContent.legalLinks).toHaveLength(3);
    expect(footerContent.socialLinks).toHaveLength(4);
  });

  it('returns growth page content safely', () => {
    const growthPage = getGrowthPageContent('pricing');

    expect(growthPage?.title).toContain('pricing');
    expect(growthPage?.premiumPlan?.bullets?.length).toBeGreaterThan(0);
    expect(growthPage?.premiumPlan?.price).toBe('$4.99');
    expect(growthPage?.premiumPlan?.annualPrice).toBe('$39.99');
    expect(growthPage?.premiumPlan?.monthlyLabel).toBe('Flexible');
    expect(growthPage?.premiumPlan?.annualLabel).toBe('Recommended');
    expect(growthPage?.premiumPlan?.note).toContain('one 14-day trial');
    expect(growthPage?.freePlan?.body).not.toContain('1W history');
    expect(growthPage?.freePlan?.features?.map((feature) => feature.text).join(' ')).not.toContain('1W');
    expect(growthPage?.freePlan?.features?.map((feature) => feature.text).join(' ')).toContain('One week of history');
    expect(growthPage?.premiumPlan?.features?.map((feature) => feature.text).join(' ')).toContain('PDF reports');
  });

  it('uses the approved free-start landing CTA copy', () => {
    const growthPage = getGrowthPageContent('home');

    expect(growthPage?.heroCtas?.[0]?.label).toBe('Start Free');
    expect(growthPage?.finalCta?.cta).toBe('Start Free');
  });
});
