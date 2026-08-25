import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { analyticsEvents } from '../../lib/observability/eventCatalog';

const trackEvent = vi.fn();

vi.mock('../../lib/observability/analytics', () => ({
  trackEvent: (...args) => trackEvent(...args),
}));

const { default: AboutScreen } = await import('./AboutScreen.jsx');
const { default: ArticlesScreen } = await import('./ArticlesScreen.jsx');
const { default: ArticleDetailScreen } = await import('./ArticleDetailScreen.jsx');
const { default: MethodologyScreen } = await import('./MethodologyScreen.jsx');
const { articleRegistry, getArticlePath } = await import('./articles/articleRegistry.js');
const { articlePillars } = await import('./articles/articlePillars.js');
const { waveAArticles } = await import('./articles/waveAArticles.js');
const { waveBArticles } = await import('./articles/waveBArticles.js');
const { methodologyContent } = await import('./methodologyContent.js');
const { default: FeaturesScreen } = await import('./FeaturesScreen.jsx');
const { default: PricingScreen } = await import('./PricingScreen.jsx');

describe('public marketing pages', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('renders the About baseline copy, content standards, and tracks a page view', () => {
    render(React.createElement(AboutScreen));

    expect(screen.getByRole('heading', { name: 'Built for the daily macro workflow.' })).toBeInTheDocument();
    expect(screen.getByText('Macro-first by default')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Public guidance should show where it comes from and where it stops.' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Read the methodology/ })).toHaveAttribute('href', '/methodology');
    expect(trackEvent).toHaveBeenCalledWith(analyticsEvents.pageViewed, { page: 'about', pathname: '/about' });
    expect(trackEvent).not.toHaveBeenCalledWith(analyticsEvents.publicCtaClicked, expect.anything());
  });

  it('renders Features from the shared growth content, links into Wave A guidance, and tracks the Features view event', () => {
    const onNavigateToArticle = vi.fn();
    render(React.createElement(FeaturesScreen, { onNavigateToArticle }));

    expect(screen.getByRole('heading', { name: 'Macro tracking built around the daily workflow.' })).toBeInTheDocument();
    expect(screen.getByText('A dashboard that shows where you stand')).toBeInTheDocument();
    const guideLink = screen.getByRole('link', { name: /Calorie target or inconsistent execution/ });
    expect(guideLink).toHaveAttribute('href', getArticlePath(waveAArticles[0].slug));
    fireEvent.click(guideLink);
    expect(onNavigateToArticle).toHaveBeenCalledWith(waveAArticles[0].slug);
    expect(trackEvent).toHaveBeenCalledWith(analyticsEvents.featuresViewed, { pathname: '/features' });
  });

  it('renders article cards as followable links, exposes trust links, and preserves in-app navigation', () => {
    const onNavigateToArticle = vi.fn();
    render(React.createElement(ArticlesScreen, { onNavigateToArticle }));

    expect(screen.getByRole('link', { name: /How fitmacros interprets tracking data/ })).toHaveAttribute('href', '/methodology');
    expect(screen.getByRole('link', { name: /Content standards and publisher information/ })).toHaveAttribute('href', '/about');

    const firstArticle = articleRegistry[0];
    const articleLink = screen.getAllByRole('link', { name: new RegExp(firstArticle.title) })[0];

    expect(articleLink).toHaveAttribute('href', getArticlePath(firstArticle.slug));
    fireEvent.click(articleLink);
    expect(onNavigateToArticle).toHaveBeenCalledWith(firstArticle.slug);
  });

  it('keeps every article card as a keyboard-focusable semantic link with a useful accessible name', () => {
    const { container } = render(React.createElement(ArticlesScreen));
    const cards = [...container.querySelectorAll('.fm-articles-card')];

    expect(cards).toHaveLength(articleRegistry.length);
    for (const card of cards) {
      expect(card.tagName).toBe('A');
      expect(card.getAttribute('href')).toMatch(/^\/articles\//);
      expect(card.getAttribute('tabindex')).not.toBe('-1');
      expect(card.textContent.trim().length).toBeGreaterThan(0);
    }
  });

  it('renders all sixteen guides inside the four approved pillars and exposes both reading paths', () => {
    render(React.createElement(ArticlesScreen));

    expect(articleRegistry).toHaveLength(16);
    expect(screen.getByRole('heading', { name: 'Start here' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Decision guides' })).toBeInTheDocument();
    for (const pillar of articlePillars) {
      expect(screen.getByRole('heading', { name: pillar.title })).toBeInTheDocument();
    }

    for (const article of [...waveAArticles, ...waveBArticles]) {
      const links = screen.getAllByRole('link', { name: new RegExp(article.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) });
      expect(links.some((link) => link.getAttribute('href') === getArticlePath(article.slug))).toBe(true);
    }
  });


  it('renders article trust metadata, sources, and curated related reading for a canonical slug', () => {
    const article = articleRegistry[0];
    render(React.createElement(ArticleDetailScreen, { slug: article.slug }));

    expect(screen.getByRole('heading', { name: article.title })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: article.sections[0].heading })).toBeInTheDocument();
    expect(screen.getByText(article.introduction[0])).toBeInTheDocument();
    expect(screen.getByText(article.sections[0].paragraphs[0])).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Worked example/ })).toBeInTheDocument();
    expect(screen.getByText(article.conclusion[0])).toBeInTheDocument();
    expect(screen.getByText('Published by')).toBeInTheDocument();
    expect(screen.getByText('August 5, 2026')).toBeInTheDocument();
    expect(screen.getByText('August 24, 2026')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /fitmacros content methodology/ })).toHaveAttribute('href', '/methodology');
    expect(screen.getByRole('link', { name: article.sourceReferences[0].title })).toHaveAttribute('href', article.sourceReferences[0].url);
    expect(screen.getByRole('heading', { name: 'Related reading' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: articleRegistry.find((candidate) => candidate.slug === article.relatedSlugs[0]).title })).toHaveAttribute(
      'href',
      getArticlePath(article.relatedSlugs[0])
    );
  });

  it('renders a Wave A guide with its worked example, uncertainty section, and sources', () => {
    const article = waveAArticles[0];
    render(React.createElement(ArticleDetailScreen, { slug: article.slug }));

    expect(screen.getByRole('heading', { name: article.title })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Worked example: four plan-versus-execution cases' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'What would change the conclusion?' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: article.sourceReferences[0].title })).toHaveAttribute('href', article.sourceReferences[0].url);
  });

  it('renders a Wave B decision guide with its worked example, uncertainty section, and sources', () => {
    const article = waveBArticles[0];
    render(React.createElement(ArticleDetailScreen, { slug: article.slug }));

    expect(screen.getByRole('heading', { name: article.title })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Worked example/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'What would change the conclusion?' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: article.sourceReferences[0].title })).toHaveAttribute('href', article.sourceReferences[0].url);
  });

  it('renders the public methodology with evidence boundaries and internal trust links', () => {
    render(React.createElement(MethodologyScreen));

    expect(screen.getByRole('heading', { name: methodologyContent.title })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '6. Observed TDEE is guarded evidence, not an automatic replacement' })).toBeInTheDocument();
    expect(screen.getByText('Published by')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: methodologyContent.sourceReferences[0].title })).toHaveAttribute(
      'href',
      methodologyContent.sourceReferences[0].url
    );
    expect(screen.getByRole('link', { name: /Browse practical guides/ })).toHaveAttribute('href', '/articles');
    expect(screen.getByRole('link', { name: /Read the fitmacros content standards/ })).toHaveAttribute('href', '/about');
    const appliedGuide = articleRegistry.find((article) => article.slug === methodologyContent.relatedArticleSlugs[0]);
    expect(screen.getByRole('link', { name: appliedGuide.title })).toHaveAttribute('href', getArticlePath(appliedGuide.slug));
  });

  it('renders Pricing plan CTAs without changing billing flow ownership', () => {
    const onNavigateToLogin = vi.fn();
    render(React.createElement(PricingScreen, { onNavigateToLogin }));

    expect(screen.getByRole('heading', { name: 'Start free. Upgrade when depth matters.' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Start for free' }));

    expect(onNavigateToLogin).toHaveBeenCalledTimes(1);
  });
});
