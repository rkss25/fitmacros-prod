import { useEffect } from 'react';
import { appIcons } from '../../components/ui/appIcons';
import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';
import { getGrowthPageContent } from './publicContentRuntime';
import PublicSection from './components/layout/PublicSection';
import PublicPageShell from './components/layout/PublicPageShell';
import PublicButton from './components/layout/PublicButton';

const landingIcons = {
  log: appIcons.actions.quickAdd,
  learn: appIcons.navigation.insights,
  repeat: appIcons.quickLog.templates,
  meals: appIcons.navigation.meals,
  history: appIcons.navigation.history,
  adjust: appIcons.quickLog.templates,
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
          <div className="fm-landing-hero-panel">
            <div className="fm-landing-hero-panel__copy">
              <div className="fm-landing-pill">{content.heroTag}</div>
              <h1 className="fm-landing-hero-panel__title">{content.heroHeadline}</h1>
              <p className="fm-landing-hero-panel__subtitle">{content.heroSub}</p>
              <div className="fm-landing-hero-panel__ctas">
                <PublicButton onClick={() => go('/login', onNavigateToLogin)}>
                  {content.heroCtas?.[0]?.label || 'Start tracking'}
                </PublicButton>
                <PublicButton variant="secondary" onClick={() => go('/features', onNavigateToFeatures)}>
                  {content.heroCtas?.[1]?.label || 'Explore features'}
                </PublicButton>
              </div>
            </div>

            <div className="fm-landing-hero-panel__visual" aria-label="fitmacros app beside real food and workout equipment">
              <picture>
                <source media="(max-width: 720px)" srcSet="/brand/fitmacros-landing-hero-mobile.webp" />
                <img
                  src="/brand/fitmacros-landing-hero.webp"
                  alt="fitmacros app shown beside balanced food and simple workout equipment"
                  className="fm-landing-hero-panel__image"
                  width="1170"
                  height="1060"
                  decoding="async"
                  fetchPriority="high"
                />
              </picture>
            </div>
          </div>
        </PublicPageShell>
      </section>

      <PublicSection density="tight">
        <div className="fm-landing-value-row" aria-label="What fitmacros helps you do">
          {content.valueStrip.map((item) => (
            <LandingValueItem key={item.title} item={item} />
          ))}
        </div>
      </PublicSection>

      <PublicSection density="tight">
        <div className="fm-landing-workflow-panel">
          <div className="fm-landing-workflow-panel__copy">
            <div className="fm-landing-pill">{content.workflow.eyebrow}</div>
            <h2 className="fm-landing-section-title">{content.workflow.title}</h2>
            <p className="fm-landing-card__body">{content.workflow.body}</p>
            <div className="fm-landing-workflow-steps" aria-label="fitmacros workflow">
              {content.workflow.steps.map((step) => (
                <div key={step.title} className="fm-landing-workflow-step">
                  <span className="fm-landing-workflow-step__icon" aria-hidden="true">
                    <LandingStepIcon icon={step.icon} />
                  </span>
                  <span>
                    <strong>{step.title}</strong>
                    <span>{step.body}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="fm-landing-workflow-panel__visual" aria-hidden="true">
            <img
              src="/brand/fitmacros-landing-workflow.webp"
              alt=""
              className="fm-landing-workflow-panel__image"
              width="980"
              height="820"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </PublicSection>

      <PublicSection density="tight">
        <div className="fm-landing-premium-panel">
          <div className="fm-landing-premium-panel__icon" aria-hidden="true">
            <PremiumIcon size={32} strokeWidth={2.1} />
          </div>
          <div className="fm-landing-premium-panel__copy">
            <h2 className="fm-landing-premium-panel__title">{content.premium.title}</h2>
            <p>{content.premium.body}</p>
          </div>
          <PublicButton variant="secondary" onClick={() => go('/pricing')}>{content.premium.cta}</PublicButton>
        </div>
      </PublicSection>

      <section className="fm-landing-final" aria-labelledby="landing-final-title">
        <PublicPageShell>
          <div className="fm-landing-final__inner">
            <h2 id="landing-final-title">{content.finalCta.title}</h2>
            <p>{content.finalCta.body}</p>
            <PublicButton onClick={() => go('/login', onNavigateToLogin)}>{content.finalCta.cta}</PublicButton>
          </div>
        </PublicPageShell>
      </section>
    </div>
  );
}

function LandingValueItem({ item }) {
  const Icon = landingIcons[item.icon] || landingIcons.log;

  return (
    <article className="fm-landing-value-item">
      <span className="fm-landing-value-item__icon" aria-hidden="true">
        <Icon size={22} strokeWidth={2.2} />
      </span>
      <span className="fm-landing-value-item__copy">
        <h2>{item.title}</h2>
        <p>{item.body}</p>
      </span>
    </article>
  );
}

function LandingStepIcon({ icon }) {
  const Icon = landingIcons[icon] || landingIcons.log;
  return <Icon size={20} strokeWidth={2.1} />;
}
