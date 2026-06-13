import { useEffect } from 'react';
import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';
import { getGrowthPageContent } from './publicContentRuntime';
import PublicPageHeader from './components/layout/PublicPageHeader';
import PublicSection from './components/layout/PublicSection';
import PublicSectionIntro from './components/layout/PublicSectionIntro';
import PublicCtaBand from './components/layout/PublicCtaBand';

export default function FeaturesScreen({ onNavigateToLogin = null, onNavigateToPricing = null }) {
  const content = getGrowthPageContent('features');

  useEffect(() => {
    trackEvent(analyticsEvents.publicCtaClicked, { page: 'features', pathname: '/features' });
  }, []);

  function go(path, handler) {
    if (typeof handler === 'function') handler(path);
    else if (typeof window !== 'undefined') window.location.assign(path);
  }

  if (!content) return null;

  return (
    <div>
      <PublicPageHeader eyebrow="Features" title={content.headline} description={content.subhead} />

      <PublicSection divider>
        <div className="fm-features-deep-dive-stack">
          {content.deepDives.map((item) => (
            <article key={item.num} className="fm-features-row">
              <div className="fm-features-row__intro">
                <div className="fm-features-row__num">{item.num}</div>
                <div className="fm-features-eyebrow">{item.eyebrow}</div>
                <h2 className="fm-features-row__title">{item.title}</h2>
                {item.tag ? <div className="fm-features-row__tag">{item.tag}</div> : null}
              </div>
              <div className="fm-features-row__body">
                <p className="fm-features-body">{item.body}</p>
                <ul className="fm-features-list">
                  {item.bullets.map((bullet) => <li key={bullet} className="fm-features-list__item">{bullet}</li>)}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </PublicSection>

      <PublicSection divider tone="soft">
        <PublicSectionIntro eyebrow="Compare plans" title="Use Free for the real core workflow. Upgrade only when you need deeper tools." description="The public pages should make this distinction clear: Free is for actual use. Premium adds depth, planning, and fewer limits for the people who need them." />
        <div className="fm-features-section-spacer" />
        <div className="fm-features-compare-grid">
          <article className="fm-features-compare-card">
            <div className="fm-features-eyebrow">Free</div>
            <h3 className="fm-features-compare-card__title">Core workflow</h3>
            <ul className="fm-features-list">{content.freeFeatures.map((item) => <li key={item} className="fm-features-list__item">{item}</li>)}</ul>
          </article>
          <article className="fm-features-compare-card">
            <div className="fm-features-eyebrow">Premium</div>
            <h3 className="fm-features-compare-card__title">Adds depth</h3>
            <ul className="fm-features-list">{content.premiumFeatures.map((item) => <li key={item} className="fm-features-list__item">{item}</li>)}</ul>
          </article>
        </div>
      </PublicSection>

      <PublicCtaBand
        title="See the workflow in context"
        description="Pricing and features should feel like one system, not disconnected landing fragments. Keep the structure calm and the decisions obvious."
        primaryLabel="Start Tracking Free"
        onPrimary={() => go('/login', onNavigateToLogin)}
        secondaryLabel="See pricing"
        onSecondary={() => go('/pricing', onNavigateToPricing)}
      />
    </div>
  );
}
