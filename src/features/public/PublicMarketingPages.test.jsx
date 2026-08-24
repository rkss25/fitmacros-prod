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

  it('renders Features from the shared growth content and tracks the Features view event', () => {
    render(React.createElement(FeaturesScreen));

    expect(screen.getByRole('heading', { name: 'Macro tracking built around the daily workflow.' })).toBeInTheDocument();
    expect(screen.getByText('A dashboard that shows where you stand')).toBeInTheDocument();
    expect(trackEvent).toHaveBeenCalledWith(analyticsEvents.featuresViewed, { pathname: '/features' });
  });

  it('renders article cards as followable links, exposes trust links, and preserves in-app navigation', () => {
    const onNavigateToArticle = vi.fn();
    render(React.createElement(ArticlesScreen, { onNavigateToArticle }));

    expect(screen.getByRole('link', { name: /How fitmacros interprets tracking data/ })).toHaveAttribute('href', '/methodology');
    expect(screen.getByRole('link', { name: /Content standards and publisher information/ })).toHaveAttribute('href', '/about');

    const firstArticle = articleRegistry[0];
    const articleLink = screen.getByRole('link', { name: new RegExp(firstArticle.title) });

    expect(articleLink).toHaveAttribute('href', getArticlePath(firstArticle.slug));
    fireEvent.click(articleLink);
    expect(onNavigateToArticle).toHaveBeenCalledWith(firstArticle.slug);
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
  });

  it('renders Pricing plan CTAs without changing billing flow ownership', () => {
    const onNavigateToLogin = vi.fn();
    render(React.createElement(PricingScreen, { onNavigateToLogin }));

    expect(screen.getByRole('heading', { name: 'Start free. Upgrade when depth matters.' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Start for free' }));

    expect(onNavigateToLogin).toHaveBeenCalledTimes(1);
  });
});
