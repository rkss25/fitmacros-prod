import { useEffect } from 'react';
import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';
import PublicPageHeader from './components/layout/PublicPageHeader';
import PublicSection from './components/layout/PublicSection';
import PublicSectionIntro from './components/layout/PublicSectionIntro';
import PublicCtaBand from './components/layout/PublicCtaBand';

export default function AboutScreen({ onNavigateToLogin = null, onNavigateToRoadmap = null }) {
  useEffect(() => {
    trackEvent(analyticsEvents.publicCtaClicked, { page: 'about', pathname: '/about' });
  }, []);

  function goToLogin() {
    if (typeof onNavigateToLogin === 'function') onNavigateToLogin('/login');
    else if (typeof window !== 'undefined') window.location.assign('/login');
  }

  function goToRoadmap(event) {
    if (typeof onNavigateToRoadmap === 'function') {
      event?.preventDefault?.();
      onNavigateToRoadmap('/roadmap');
      return;
    }

    if (typeof window !== 'undefined') {
      window.location.assign('/roadmap');
    }
  }

  return (
    <div>
      <PublicPageHeader
        eyebrow="Company"
        title="Built for people who track seriously."
        description="fitmacros exists because there is a real gap between what most nutrition apps are optimised for and what a person who actually tracks their macros needs every single day."
      />

      <PublicSection divider>
        <div className="fm-about-split">
          <div className="fm-about-split__intro">
            <PublicSectionIntro eyebrow="Why fitmacros exists" title="Most nutrition apps are built to keep you inside them." />
          </div>
          <div className="fm-about-copy-stack">
            <p className="fm-about-body">Most nutrition apps are optimised for engagement, not for the person using them. More screens, more prompts, more content, more coaching nudges — everything designed to maximise time in the app, not time away from it with your nutrition actually handled.</p>
            <p className="fm-about-body">fitmacros is taking the opposite approach. The measure of success is how quickly you can log your meals and get back to your day. Not how long you stay scrolling. Not how many features you interact with. Just: did you hit your targets, and did logging them take less than two minutes?</p>
            <p className="fm-about-body">That is a narrower, harder promise than "everything in one app." It is also a more honest one.</p>
          </div>
        </div>
      </PublicSection>

      <PublicSection divider tone="soft">
        <PublicSectionIntro eyebrow="Product philosophy" title="Four things fitmacros actually believes." />
        <div className="fm-about-section-spacer" />
        <div className="fm-about-cards">
          {[
            {
              num: '01',
              title: 'Macros first, always.',
              body: 'Protein, carbs, and fat are the primary lens. Not calories alone, not food scores, not habit streaks. The dashboard is built around your macro breakdown because that is what matters most to people who track seriously.',
            },
            {
              num: '02',
              title: 'Repeat meals are the real workflow.',
              body: 'Most people eat from a set of 30–40 familiar foods most of the time. Templates and saved meals are not a convenience feature — they are the core of what makes daily tracking sustainable at all.',
            },
            {
              num: '03',
              title: 'Intelligence that earns its place.',
              body: 'Insights should surface what you would miss by looking at one day at a time. Pattern detection, adherence trends, and projection tools exist to help you think, not to fill a dashboard with numbers you already knew.',
            },
            {
              num: '04',
              title: 'Premium that adds depth, not access.',
              body: 'The free plan is a real product, not a trial. Premium exists for people who are already using fitmacros and want more history, more planning tools, and fewer limits — not for people who want to use the product at all.',
            },
          ].map((card) => (
            <div key={card.num} className="fm-about-philosophy-card">
              <div className="fm-about-philosophy-card__num">{card.num}</div>
              <div className="fm-about-philosophy-card__title">{card.title}</div>
              <p className="fm-about-philosophy-card__body">{card.body}</p>
            </div>
          ))}
        </div>
      </PublicSection>

      <PublicSection divider>
        <div className="fm-about-split">
          <div className="fm-about-split__intro">
            <PublicSectionIntro eyebrow="What makes fitmacros different" title="Restraint is the product." />
          </div>
          <div className="fm-about-copy-stack">
            <p className="fm-about-body">The honest answer to what makes fitmacros different is what it is not trying to become. Not a recipe platform. Not a coaching app. Not a social product. Not the largest food database available. Not a wellness content feed.</p>
            <p className="fm-about-body">fitmacros is trying to be the best daily macro workflow for people who already have some structure in how they eat. That means fast logging, smart reuse, useful interpretation of your own data, and a mobile experience (coming soon) that carries the same discipline as the web product.</p>
            <p className="fm-about-body">Growth comes from making the product better for the people already using it — not from adding features that dilute what it is good at.</p>
          </div>
        </div>
      </PublicSection>

      <PublicSection divider tone="soft">
        <PublicSectionIntro eyebrow="What fitmacros will never do" title="Some commitments are worth making explicitly." />
        <div className="fm-about-section-spacer" />
        <div className="fm-about-never-grid">
          {[
            { label: 'No intrusive product clutter', body: 'fitmacros should stay focused on logging and insight clarity. Monetization must not turn the product into an attention trap.' },
            { label: 'No selling your data', body: 'What you eat is not a product. Your logging data is never sold or used to build advertising profiles.' },
            { label: 'No engagement traps', body: 'There are no streaks designed to create anxiety, no gamification layers, no dark patterns around cancellation.' },
            { label: 'No fake trial', body: 'The free plan is a real, permanent experience — not a countdown to a paywall. You can use fitmacros for free indefinitely.' },
          ].map((item) => (
            <div key={item.label} className="fm-about-trust-card">
              <div className="fm-about-trust-card__check">✓</div>
              <div>
                <div className="fm-about-trust-card__label">{item.label}</div>
                <p className="fm-about-trust-card__body">{item.body}</p>
              </div>
            </div>
          ))}
        </div>
      </PublicSection>

      <PublicSection divider>
        <div className="fm-about-split">
          <div className="fm-about-split__intro">
            <PublicSectionIntro eyebrow="What's next" title="Web-first now. Mobile next. Smarter over time." />
          </div>
          <div className="fm-about-copy-stack">
            <p className="fm-about-body">fitmacros is in a focused web-first phase. iOS and Android apps are in active development. The roadmap prioritises the things that make daily use genuinely better: faster logging, stronger template workflows, smarter pattern detection, and a mobile experience that feels like the same product — not a different one.</p>
            <p className="fm-about-body">Longer term, the product gets smarter as your data accumulates. Better projections, better pattern detection, better personalisation of what insights are actually relevant to your specific eating pattern. Not AI for the sake of it — AI because your own history is genuinely useful if interpreted well.</p>
            <a href="/roadmap" onClick={goToRoadmap} className="fm-about-roadmap-link">See the full roadmap →</a>
          </div>
        </div>
      </PublicSection>

      <PublicCtaBand
        title="See what it actually feels like to use."
        description="The free plan is the full core workflow. No card required. Upgrade if and when it earns it."
        primaryLabel="Start Tracking Free"
        onPrimary={goToLogin}
      />
    </div>
  );
}
