import { useEffect } from 'react';
import { appIcons } from '../../components/ui/appIcons';
import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';
import { getGrowthPageContent } from './publicContentRuntime';
import Button from '../../components/ui/Button';
import PublicPageHeader from './components/layout/PublicPageHeader';
import PublicSection from './components/layout/PublicSection';
import PublicSectionIntro from './components/layout/PublicSectionIntro';
import PublicCtaBand from './components/layout/PublicCtaBand';
import { navigatePublicPath } from './publicNavigation';

export default function PricingScreen({ onNavigateToLogin = null, onNavigateToFeatures = null }) {
  const content = getGrowthPageContent('pricing');

  useEffect(() => {
    trackEvent(analyticsEvents.pricingViewed, { pathname: '/pricing' });
  }, []);

  if (!content) return null;

  return (
    <div>
      <PublicPageHeader eyebrow="Pricing" title={content.headline} description={content.subhead} />

      <PublicSection divider>
        <div className="fm-pricing-grid">
          <PricingPlanCard plan={content.freePlan} kind="free" onSelect={() => navigatePublicPath('/login', onNavigateToLogin)} />
          <PricingPlanCard plan={content.premiumPlan} kind="premium" onSelect={() => navigatePublicPath('/login', onNavigateToLogin)} />
        </div>
      </PublicSection>

      <PublicSection divider tone="soft" density="tight">
        <PublicSectionIntro eyebrow="FAQ" title="Common questions" description="Clear answers before you decide whether Free or Premium fits how you want to track." />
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
        description="Use the core tracker for free, then upgrade only when deeper ranges, automation, and planning tools are worth it for you."
        primaryLabel="Start Free"
        onPrimary={() => navigatePublicPath('/login', onNavigateToLogin)}
        secondaryLabel="See Features"
        onSecondary={() => navigatePublicPath('/features', onNavigateToFeatures)}
      />
    </div>
  );
}

function PricingPlanCard({ plan, kind, onSelect }) {
  const isPremium = kind === 'premium';
  const PlanIcon = isPremium ? appIcons.premium.crown : appIcons.premium.free;
  const features = normalizeFeatures(plan);

  return (
    <article className={isPremium ? 'fm-pricing-plan fm-pricing-plan--premium' : 'fm-pricing-plan'}>
      <div className="fm-pricing-plan__header">
        <div className={isPremium ? 'fm-pricing-title-row fm-pricing-title-row--premium' : 'fm-pricing-title-row'}>
          <PlanIcon size={18} strokeWidth={isPremium ? 2.8 : 2.55} aria-hidden="true" />
          <span>{plan.badge}</span>
        </div>

        {isPremium ? (
          <div className="fm-pricing-price-pair" aria-label="Premium monthly and annual prices">
            <PriceBox title="Monthly" value={plan.price} suffix="/mo" label={plan.monthlyLabel} />
            <PriceBox title="Annual" value={plan.annualPrice} suffix="/yr" label={plan.annualLabel} premium />
          </div>
        ) : (
          <div className="fm-pricing-price-pair fm-pricing-price-pair--free" aria-label="Free plan price">
            <PriceBox title="Free" value={plan.price} label="Always available" />
          </div>
        )}
      </div>

      <div className="fm-pricing-plan__copy">
        <h2 className="fm-pricing-plan__title">{plan.headline}</h2>
        <p className="fm-pricing-body">{plan.body}</p>
      </div>

      <div className="fm-pricing-included-label">Included:</div>
      <ul className="fm-pricing-list">
        {features.map((feature) => (
          <li key={feature.text} className={feature.included === false ? 'fm-pricing-list__item fm-pricing-list__item--muted' : 'fm-pricing-list__item'}>
            <FeatureMarker included={feature.included !== false} premium={isPremium} />
            <span>{feature.text}</span>
          </li>
        ))}
      </ul>
      <div className="fm-pricing-plan__actions">
        <Button variant={isPremium ? 'primary' : 'secondary'} size="medium" shape="rounded" onClick={onSelect} fullWidth>
          {plan.cta}
        </Button>
      </div>
      <p className="fm-pricing-note">{plan.note}</p>
    </article>
  );
}

function PriceBox({ title, value, suffix = '', label, premium = false }) {
  return (
    <div className={premium ? 'fm-pricing-price-option fm-pricing-price-option--annual' : 'fm-pricing-price-option'}>
      <span className="fm-pricing-price-option__label">{title}</span>
      <span className="fm-pricing-price">
        {value}
        {suffix ? <span className="fm-pricing-price__suffix">{suffix}</span> : null}
      </span>
      <span className={premium ? 'fm-pricing-price-option__value fm-pricing-price-option__value--annual' : 'fm-pricing-price-option__value'}>{label}</span>
    </div>
  );
}

function FeatureMarker({ included, premium }) {
  const Icon = included ? appIcons.premium.check : appIcons.actions.remove;
  const className = included
    ? premium
      ? 'fm-pricing-list__marker fm-pricing-list__marker--premium'
      : 'fm-pricing-list__marker'
    : 'fm-pricing-list__marker fm-pricing-list__marker--muted';

  return (
    <span className={className} aria-hidden="true">
      <Icon size={13} strokeWidth={included ? 2.8 : 2.4} />
    </span>
  );
}

function normalizeFeatures(plan) {
  return (plan.features || plan.bullets || []).map((item) => (typeof item === 'string' ? { text: item, included: true } : item));
}
