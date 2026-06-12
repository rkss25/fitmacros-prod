import { useEffect } from 'react';
import { appIcons } from '../../components/ui/appIcons';
import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';
import { getGrowthPageContent } from './publicContentRuntime';
import PublicSection from './components/layout/PublicSection';
import PublicPageShell from './components/layout/PublicPageShell';
import PublicButton from './components/layout/PublicButton';
import PublicCtaBand from './components/layout/PublicCtaBand';

const landingIcons = {
  log: appIcons.actions.quickAdd,
  learn: appIcons.navigation.insights,
  repeat: appIcons.quickLog.templates,
  dashboard: appIcons.navigation.dashboard,
  templates: appIcons.actions.autoLog,
  premium: appIcons.premium.crown,
};

export default function LandingScreen({ onNavigateToLogin = null, onNavigateToFeatures = null }) {
  const content = getGrowthPageContent('home');

  useEffect(() => {
    trackEvent(analyticsEvents.landingViewed, { pathname: '/' });
  }, []);

  function go(path, handler) {
    if (typeof handler === 'function') handler(path);
    else if (typeof window !== 'undefined') window.location.assign(path);
  }

  if (!content) return null;

  const PremiumIcon = landingIcons.premium;

  return (
    <div className="fm-landing-page">
      <section className="fm-landing-section fm-landing-section--hero">
        <PublicPageShell spacing="publicHero">
          <div className="fm-landing-hero-card">
            <div className="fm-landing-hero-card__copy">
              <div className="fm-landing-pill">{content.heroTag}</div>
              <h1 className="fm-landing-hero-card__title">{content.heroHeadline}</h1>
              <p className="fm-landing-hero-card__subtitle">{content.heroSub}</p>
              <div className="fm-landing-hero-card__ctas">
                <PublicButton onClick={() => go('/login', onNavigateToLogin)}>
                  {content.heroCtas?.[0]?.label || 'Start tracking'}
                </PublicButton>
                <PublicButton variant="secondary" onClick={() => go('/features', onNavigateToFeatures)}>
                  {content.heroCtas?.[1]?.label || 'Explore features'}
                </PublicButton>
              </div>
              <p className="fm-landing-hero-card__note">{content.heroNote}</p>
            </div>

            <div className="fm-landing-hero-card__visual" aria-label="fitmacros app with real meals and workout equipment">
              <picture>
                <source media="(max-width: 720px)" srcSet="/brand/fitmacros-landing-hero-mobile.webp" />
                <img
                  src="/brand/fitmacros-landing-hero.webp"
                  alt="fitmacros app shown beside balanced meals and simple workout equipment"
                  className="fm-landing-hero-card__image"
                  width="1400"
                  height="900"
                  decoding="async"
                  fetchPriority="high"
                />
              </picture>
            </div>
          </div>
        </PublicPageShell>
      </section>

      <PublicSection density="tight">
        <div className="fm-landing-value-grid" aria-label="What fitmacros helps you do">
          {content.valueStrip.map((item) => (
            <LandingValueCard key={item.title} item={item} />
          ))}
        </div>
      </PublicSection>

      <PublicSection divider density="tight">
        <div className="fm-landing-flow-card">
          <div className="fm-landing-flow-card__intro">
            <div className="fm-landing-pill">{content.workflow.eyebrow}</div>
            <h2 className="fm-landing-section-title">{content.workflow.title}</h2>
            <p className="fm-landing-card__body">{content.workflow.body}</p>
          </div>
          <div className="fm-landing-flow-card__steps" aria-label="fitmacros workflow">
            {content.workflow.steps.map((step) => (
              <div key={step.title} className="fm-landing-flow-step">
                <span className="fm-landing-flow-step__index">{step.index}</span>
                <span className="fm-landing-flow-step__title">{step.title}</span>
                <span className="fm-landing-flow-step__body">{step.body}</span>
              </div>
            ))}
          </div>
        </div>
      </PublicSection>

      <PublicSection divider density="tight">
        <div className="fm-landing-product-grid">
          {content.featureCards.map((item) => (
            <LandingProductCard key={item.title} item={item} />
          ))}
        </div>
      </PublicSection>

      <PublicSection divider density="tight">
        <div className="fm-landing-premium-card">
          <div className="fm-landing-premium-card__copy">
            <div className="fm-landing-premium-card__icon" aria-hidden="true">
              <PremiumIcon size={22} strokeWidth={2.2} />
            </div>
            <div>
              <div className="fm-landing-pill">{content.premium.eyebrow}</div>
              <h2 className="fm-landing-section-title">{content.premium.title}</h2>
              <p className="fm-landing-card__body">{content.premium.body}</p>
            </div>
          </div>
          <div className="fm-landing-premium-card__list" aria-label="Premium highlights">
            {content.premium.items.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
          <PublicButton variant="secondary" onClick={() => go('/pricing')}>{content.premium.cta}</PublicButton>
        </div>
      </PublicSection>

      <PublicCtaBand
        title={content.finalCta.title}
        description={content.finalCta.body}
        primaryLabel={content.finalCta.cta}
        onPrimary={() => go('/login', onNavigateToLogin)}
      />
    </div>
  );
}

function LandingValueCard({ item }) {
  const Icon = landingIcons[item.icon] || landingIcons.dashboard;

  return (
    <article className="fm-landing-card fm-landing-card--value">
      <div className="fm-landing-card__icon" aria-hidden="true">
        <Icon size={22} strokeWidth={2.2} />
      </div>
      <h2 className="fm-landing-card__title">{item.title}</h2>
      <p className="fm-landing-card__body">{item.body}</p>
    </article>
  );
}

function LandingProductCard({ item }) {
  const Icon = landingIcons[item.icon] || landingIcons.dashboard;

  return (
    <article className="fm-landing-card fm-landing-card--product">
      <div className="fm-landing-card__icon" aria-hidden="true">
        <Icon size={22} strokeWidth={2.2} />
      </div>
      <div>
        <h2 className="fm-landing-card__title">{item.title}</h2>
        <p className="fm-landing-card__body">{item.body}</p>
      </div>
    </article>
  );
}
