import { useEffect } from 'react';
import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';
import { getGrowthPageContent } from './publicContentRuntime';
import PublicPageHeader from './components/layout/PublicPageHeader';
import PublicSection from './components/layout/PublicSection';
import PublicSectionIntro from './components/layout/PublicSectionIntro';
import PublicCtaBand from './components/layout/PublicCtaBand';

export default function PricingScreen({ onNavigateToLogin = null, onNavigateToFeatures = null }) {
  const content = getGrowthPageContent('pricing');

  useEffect(() => {
    trackEvent(analyticsEvents.pricingViewed, { pathname: '/pricing' });
  }, []);

  function go(path, handler) {
    if (typeof handler === 'function') handler(path);
    else if (typeof window !== 'undefined') window.location.assign(path);
  }

  if (!content) return null;

  const normalizeFeatures = (plan) => (plan.features || plan.bullets || []).map((item) => typeof item === 'string' ? { text: item, included: true } : item);

  return (
    <div>
      <PublicPageHeader eyebrow="Pricing" title={content.headline} description={content.subhead} />

      <PublicSection divider>
        <div className="fm-pricing-grid">
          {[content.freePlan, content.premiumPlan].map((plan, index) => {
            const isPremium = index === 1;
            const features = normalizeFeatures(plan);
            return (
              <article key={plan.badge || plan.headline} className={isPremium ? 'fm-pricing-plan fm-pricing-plan--premium' : 'fm-pricing-plan'}>
                <div className="fm-pricing-plan__header">
                  <div className="fm-pricing-label-row">
                    <span className={isPremium ? 'fm-pricing-plan-label fm-pricing-plan-label--premium' : 'fm-pricing-plan-label'}>{plan.badge}</span>
                  </div>
                  {isPremium ? (
                    <div className="fm-pricing-price-pair" aria-label="Premium monthly and annual prices">
                      <div className="fm-pricing-price-option">
                        <span className="fm-pricing-price-option__label">Monthly</span>
                        <span className="fm-pricing-price-option__value">{plan.monthlyLabel}</span>
                        <span className="fm-pricing-price">
                          {plan.price}
                          <span className="fm-pricing-price__suffix">/mo</span>
                        </span>
                      </div>
                      <div className="fm-pricing-price-option fm-pricing-price-option--annual">
                        <span className="fm-pricing-price-option__label">Annual</span>
                        <span className="fm-pricing-price-option__value fm-pricing-price-option__value--annual">{plan.annualLabel}</span>
                        <span className="fm-pricing-price">
                          {plan.annualPrice}
                          <span className="fm-pricing-price__suffix">/yr</span>
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="fm-pricing-price">{plan.price}</div>
                  )}
                  <div className="fm-pricing-cadence">{plan.cadence}</div>
                </div>
                <div className="fm-pricing-plan__copy">
                  <h2 className="fm-pricing-plan__title">{plan.headline}</h2>
                  <p className="fm-pricing-body">{plan.body}</p>
                </div>
                <ul className="fm-pricing-list">
                  {features.map((feature) => (
                    <li key={feature.text} className={feature.included === false ? 'fm-pricing-list__item fm-pricing-list__item--muted' : 'fm-pricing-list__item'}>
                      <span className={feature.included === false ? 'fm-pricing-list__marker fm-pricing-list__marker--muted' : 'fm-pricing-list__marker'}>{feature.included === false ? '–' : '✓'}</span>
                      <span>{feature.text}</span>
                    </li>
                  ))}
                </ul>
                <p className="fm-pricing-note">{plan.note}</p>
              </article>
            );
          })}
        </div>
      </PublicSection>

      <PublicSection divider tone="soft" density="tight">
        <PublicSectionIntro eyebrow="FAQ" title="Common questions" description="Pricing gets noisy when every surface tries to sell the same decision twice. Keep the plan comparison clean, then answer the obvious follow-up questions once." />
        <div className="fm-pricing-section-spacer" />
        <div className="fm-pricing-faq-grid">
          {content.faq.map((item) => (
            <article key={item.q} className="fm-pricing-faq-card">
              <h3 className="fm-pricing-faq-card__title">{item.q}</h3>
              <p className="fm-pricing-body">{item.a}</p>
            </article>
          ))}
        </div>
      </PublicSection>

      <PublicCtaBand
        title="Start with the real free product"
        description="The free plan should stand on its own. Premium should feel like added depth, not access to the basics."
        primaryLabel="Start tracking free"
        onPrimary={() => go('/login', onNavigateToLogin)}
        secondaryLabel="See features"
        onSecondary={() => go('/features', onNavigateToFeatures)}
      />
    </div>
  );
}
