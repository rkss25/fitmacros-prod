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
const { articleRegistry, getArticlePath } = await import('./articles/articleRegistry.js');
const { default: FeaturesScreen } = await import('./FeaturesScreen.jsx');
const { default: PricingScreen } = await import('./PricingScreen.jsx');

describe('public marketing pages', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('renders the About baseline copy and tracks a page view', () => {
    render(React.createElement(AboutScreen));

    expect(screen.getByRole('heading', { name: 'Built for the daily macro workflow.' })).toBeInTheDocument();
    expect(screen.getByText('Macro-first by default')).toBeInTheDocument();
    expect(trackEvent).toHaveBeenCalledWith(analyticsEvents.pageViewed, { page: 'about', pathname: '/about' });
    expect(trackEvent).not.toHaveBeenCalledWith(analyticsEvents.publicCtaClicked, expect.anything());
  });

  it('renders Features from the shared growth content and tracks the Features view event', () => {
    render(React.createElement(FeaturesScreen));

    expect(screen.getByRole('heading', { name: 'Macro tracking built around the daily workflow.' })).toBeInTheDocument();
    expect(screen.getByText('A dashboard that shows where you stand')).toBeInTheDocument();
    expect(trackEvent).toHaveBeenCalledWith(analyticsEvents.featuresViewed, { pathname: '/features' });
  });


  it('renders article cards as followable links and preserves in-app navigation', () => {
    const onNavigateToArticle = vi.fn();
    render(React.createElement(ArticlesScreen, { onNavigateToArticle }));

    const firstArticle = articleRegistry[0];
    const articleLink = screen.getByRole('link', { name: new RegExp(firstArticle.title) });

    expect(articleLink).toHaveAttribute('href', getArticlePath(firstArticle.slug));
    fireEvent.click(articleLink);
    expect(onNavigateToArticle).toHaveBeenCalledWith(firstArticle.slug);
  });

  it('renders full article content for a registered canonical slug', () => {
    const article = articleRegistry[0];
    render(React.createElement(ArticleDetailScreen, { slug: article.slug }));

    expect(screen.getByRole('heading', { name: article.title })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: article.sections[0].heading })).toBeInTheDocument();
    expect(screen.getByText(article.sections[0].body)).toBeInTheDocument();
  });

  it('renders Pricing plan CTAs without changing billing flow ownership', () => {
    const onNavigateToLogin = vi.fn();
    render(React.createElement(PricingScreen, { onNavigateToLogin }));

    expect(screen.getByRole('heading', { name: 'Start free. Upgrade when depth matters.' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Start for free' }));

    expect(onNavigateToLogin).toHaveBeenCalledTimes(1);
  });
});
