import { useEffect } from 'react';
import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';
import PublicPageHeader from './components/layout/PublicPageHeader';
import PublicSection from './components/layout/PublicSection';
import PublicSectionIntro from './components/layout/PublicSectionIntro';
import PublicCard from './components/layout/PublicCard';
import PublicCtaBand from './components/layout/PublicCtaBand';
import { publicContentStandards } from './contentTrust';
import { handlePublicNavigationEvent, navigatePublicPath } from './publicNavigation';

const productPrinciples = [
  {
    eyebrow: '01',
    title: 'Macro-first by default',
    body: 'Calories matter, but protein, carbs, and fat are the workflow. fitmacros keeps those numbers visible instead of hiding them behind generic scores.',
  },
  {
    eyebrow: '02',
    title: 'Repeat meals are normal',
    body: 'Most people rotate through familiar meals. Saved meals, templates, and reuse are treated as the core daily workflow, not a side feature.',
  },
  {
    eyebrow: '03',
    title: 'Insight without clutter',
    body: 'History and trends should help you understand your pattern quickly, then get out of the way so the product stays calm and usable.',
  },
];

const commitments = [
  {
    title: 'No attention traps',
    body: 'The product should make tracking faster, not turn nutrition into another feed to scroll.',
  },
  {
    title: 'No fake free plan',
    body: 'Free is meant to be a real core experience. Premium adds depth when the deeper tools are worth it.',
  },
  {
    title: 'No selling your food data',
    body: 'Your logging data is personal. It should not become an advertising profile or a product sold to someone else.',
  },
  {
    title: 'No bloated coaching language',
    body: 'fitmacros should show clear numbers and useful patterns without pretending every screen is a lecture.',
  },
];

export default function AboutScreen({
  onNavigateToLogin = null,
  onNavigateToRoadmap = null,
  onNavigateToMethodology = null,
  onNavigateToArticles = null,
}) {
  useEffect(() => {
    trackEvent(analyticsEvents.pageViewed, { page: 'about', pathname: '/about' });
  }, []);

  function goToLogin() {
    navigatePublicPath('/login', onNavigateToLogin);
  }

  function goToRoadmap(event) {
    handlePublicNavigationEvent(event, '/roadmap', onNavigateToRoadmap);
  }

  function goToMethodology(event) {
    handlePublicNavigationEvent(event, '/methodology', onNavigateToMethodology);
  }

  function goToArticles(event) {
    handlePublicNavigationEvent(event, '/articles', onNavigateToArticles);
  }

  return (
    <div>
      <PublicPageHeader
        eyebrow="About"
        title="Built for the daily macro workflow."
        description="fitmacros is made for people who want tracking to feel clear, fast, and repeatable — not noisy, bloated, or built around keeping you in the app longer."
      />

      <PublicSection divider>
        <div className="fm-public-page-split">
          <PublicSectionIntro eyebrow="Why it exists" title="The job is simple: make serious tracking easier to repeat." />
          <div className="fm-public-copy-stack">
            <p className="fm-public-body">Most nutrition apps try to become everything at once: giant databases, coaching prompts, content feeds, recipes, challenges, and upsells. That can make daily tracking feel heavier than it needs to be.</p>
            <p className="fm-public-body">fitmacros takes the narrower route. The product is focused on logging, targets, repeat meals, history, and useful interpretation of your own numbers.</p>
          </div>
        </div>
      </PublicSection>

      <PublicSection divider tone="soft">
        <PublicSectionIntro eyebrow="Product principles" title="What the baseline experience is built around." />
        <div className="fm-public-section-spacer" />
        <div className="fm-public-card-grid fm-public-card-grid--three">
          {productPrinciples.map((item) => (
            <PublicCard key={item.title} variant="default" eyebrow={item.eyebrow} title={item.title} body={item.body} />
          ))}
        </div>
      </PublicSection>

      <PublicSection divider>
        <div className="fm-public-page-split">
          <PublicSectionIntro eyebrow="How it should feel" title="Fast enough for normal days. Clear enough for serious goals." />
          <div className="fm-public-copy-stack">
            <p className="fm-public-body">A good macro tracker should make your day easier to understand in seconds: what you ate, what remains, where you are drifting, and what patterns keep repeating.</p>
            <p className="fm-public-body">That is the standard for future pages too. About, Features, and Pricing should reuse the same calm public system already approved through Landing and Sign In.</p>
            <a href="/roadmap" onClick={goToRoadmap} className="fm-public-inline-link">See the roadmap →</a>
          </div>
        </div>
      </PublicSection>

      <PublicSection divider tone="soft">
        <PublicSectionIntro eyebrow="Commitments" title="A focused product should be clear about what it will not become." />
        <div className="fm-public-section-spacer" />
        <div className="fm-public-card-grid fm-public-card-grid--two">
          {commitments.map((item) => (
            <PublicCard key={item.title} variant="default" title={item.title} body={item.body} />
          ))}
        </div>
      </PublicSection>

      <PublicSection divider>
        <PublicSectionIntro eyebrow="Content standards" title="Public guidance should show where it comes from and where it stops." />
        <div className="fm-public-section-spacer" />
        <div className="fm-public-card-grid fm-public-card-grid--two">
          {publicContentStandards.map((item) => (
            <PublicCard key={item.title} variant="default" title={item.title} body={item.body} />
          ))}
        </div>
        <div className="fm-public-trust-links">
          <a href="/methodology" onClick={goToMethodology} className="fm-public-inline-link">Read the methodology →</a>
          <a href="/articles" onClick={goToArticles} className="fm-public-inline-link">Browse public guides →</a>
        </div>
      </PublicSection>

      <PublicCtaBand
        title="Try the core workflow first."
        description="The free plan is the real starting point. Upgrade only when Premium earns its place in how you track."
        primaryLabel="Start Free"
        onPrimary={goToLogin}
      />
    </div>
  );
}
