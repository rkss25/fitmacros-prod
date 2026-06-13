import { useEffect } from 'react';
import { appIcons } from '../../components/ui/appIcons';
import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';
import { getGrowthPageContent } from './publicContentRuntime';
import PublicPageShell from './components/layout/PublicPageShell';
import Button from '../../components/ui/Button';

const landingIcons = {
  log: appIcons.actions.quickAdd,
  learn: appIcons.navigation.insights,
  quickLog: appIcons.navigation.quickLog,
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
      <section className="fm-landing-hero" aria-labelledby="landing-hero-title">
        <picture className="fm-landing-hero__media" aria-hidden="true">
          <source media="(max-width: 760px)" srcSet="/brand/fitmacros-landing-hero-mobile.webp" />
          <source media="(max-width: 1080px)" srcSet="/brand/fitmacros-landing-hero-tablet.webp" />
          <img
            src="/brand/fitmacros-landing-hero-desktop.webp"
            alt=""
            className="fm-landing-hero__image"
            width="2560"
            height="1120"
            decoding="async"
            fetchPriority="high"
          />
        </picture>
        <div className="fm-landing-hero__shade" aria-hidden="true" />
        <PublicPageShell>
          <div className="fm-landing-hero__copy">
            <div className="fm-landing-pill">{content.heroTag}</div>
            <h1 id="landing-hero-title" className="fm-landing-hero__title">{content.heroHeadline}</h1>
            <p className="fm-landing-hero__subtitle">{content.heroSub}</p>
            <div className="fm-landing-hero__ctas">
              <Button variant="publicPrimary" className="fm-landing-cta" onClick={() => go('/login', onNavigateToLogin)}>
                {content.heroCtas?.[0]?.label || 'Start Tracking'}
              </Button>
              <Button variant="publicSecondary" className="fm-landing-cta" onClick={() => go('/features', onNavigateToFeatures)}>
                {content.heroCtas?.[1]?.label || 'Explore Features'}
              </Button>
            </div>
          </div>
        </PublicPageShell>
      </section>

      <section className="fm-landing-band fm-landing-band--values" aria-label="What fitmacros helps you do">
        <PublicPageShell>
          <div className="fm-landing-value-row">
            {content.valueStrip.map((item) => (
              <LandingValueItem key={item.title} item={item} />
            ))}
          </div>
        </PublicPageShell>
      </section>

      <section className="fm-landing-band fm-landing-band--workflow" aria-labelledby="landing-workflow-title">
        <PublicPageShell>
          <div className="fm-landing-workflow">
            <div className="fm-landing-workflow__copy">
              <div className="fm-landing-pill">{content.workflow.eyebrow}</div>
              <h2 id="landing-workflow-title" className="fm-landing-section-title">{content.workflow.title}</h2>
              <p className="fm-landing-section-body">{content.workflow.body}</p>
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
            <div className="fm-landing-workflow__visual" aria-hidden="true">
              <img
                src="/brand/fitmacros-landing-workflow.webp"
                alt=""
                className="fm-landing-workflow__image"
                width="1984"
                height="1424"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </PublicPageShell>
      </section>

      <section className="fm-landing-band fm-landing-band--premium" aria-labelledby="landing-premium-title">
        <img
          src="/brand/fitmacros-landing-premium-bg.webp"
          alt=""
          className="fm-landing-premium__background"
          width="1920"
          height="560"
          loading="lazy"
          decoding="async"
          aria-hidden="true"
        />
        <div className="fm-landing-premium__veil" aria-hidden="true" />
        <PublicPageShell>
          <div className="fm-landing-premium">
            <div className="fm-landing-premium__icon" aria-hidden="true">
              <PremiumIcon size={34} strokeWidth={2.1} />
            </div>
            <div className="fm-landing-premium__copy">
              <h2 id="landing-premium-title" className="fm-landing-premium__title">{content.premium.title}</h2>
              <p>{content.premium.body}</p>
            </div>
            <Button variant="publicSecondary" className="fm-landing-section-action" onClick={() => go('/pricing')}>{content.premium.cta}</Button>
          </div>
        </PublicPageShell>
      </section>

      <section className="fm-landing-band fm-landing-final" aria-labelledby="landing-final-title">
        <PublicPageShell>
          <div className="fm-landing-final__inner">
            <div>
              <h2 id="landing-final-title">{content.finalCta.title}</h2>
              <p>{content.finalCta.body}</p>
            </div>
            <Button variant="publicPrimary" className="fm-landing-section-action" onClick={() => go('/login', onNavigateToLogin)}>{content.finalCta.cta}</Button>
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
