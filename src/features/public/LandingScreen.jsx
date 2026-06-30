import { useEffect } from 'react';
import { appIcons } from '../../components/ui/appIcons';
import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';
import { getGrowthPageContent } from './publicContentRuntime';
import PublicPageShell from './components/layout/PublicPageShell';
import Button from '../../components/ui/Button';
import { navigatePublicPath } from './publicNavigation';
import LandingPill from './components/LandingPill';

const landingIcons = {
  log: appIcons.actions.quickAdd,
  learn: appIcons.navigation.insights,
  quickLog: appIcons.navigation.quickLog,
  repeat: appIcons.quickLog.templates,
  meals: appIcons.navigation.templates,
  history: appIcons.navigation.history,
  adjust: appIcons.quickLog.templates,
};

export default function LandingScreen({ onNavigateToLogin = null, onNavigateToFeatures = null, onNavigateToPricing = null }) {
  const content = getGrowthPageContent('home');

  useEffect(() => {
    trackEvent(analyticsEvents.landingViewed, { pathname: '/' });
  }, []);

  if (!content) return null;


  return (
    <div className="fm-landing-page">
      <section className="fm-landing-hero fm-on-media" aria-labelledby="landing-hero-title">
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
            <LandingPill>{content.heroTag}</LandingPill>
            <h1 id="landing-hero-title" className="fm-landing-hero__title">{content.heroHeadline}</h1>
            <p className="fm-landing-hero__subtitle">{formatHeroSubtitle(content.heroSub)}</p>
            <div className="fm-landing-hero__ctas">
              <Button variant="primary" className="fm-landing-cta" size="medium" shape="rounded" onClick={() => navigatePublicPath('/login', onNavigateToLogin)}>
                {content.heroCtas?.[0]?.label || 'Start Free'}
              </Button>
              <Button variant="secondary" className="fm-landing-cta" size="medium" shape="rounded" onClick={() => navigatePublicPath('/features', onNavigateToFeatures)}>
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
              <LandingPill>{content.workflow.eyebrow}</LandingPill>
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
                width="1448"
                height="1086"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </PublicPageShell>
      </section>

      <section className="fm-landing-band fm-landing-band--premium fm-on-media" aria-labelledby="landing-premium-title">
        <PublicPageShell>
          <div className="fm-landing-premium">
            <div className="fm-landing-premium__copy">
              <LandingPill>{content.premium.eyebrow}</LandingPill>
              <h2 id="landing-premium-title" className="fm-landing-premium__title">{formatPremiumTitle(content.premium.title)}</h2>
              <p>{content.premium.body}</p>
              <Button variant="secondary" className="fm-landing-section-action fm-landing-premium__cta" size="medium" shape="rounded" onClick={() => navigatePublicPath('/pricing', onNavigateToPricing)}>{content.premium.cta}</Button>
            </div>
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
            <Button variant="primary" className="fm-landing-section-action" size="medium" shape="rounded" onClick={() => navigatePublicPath('/login', onNavigateToLogin)}>{content.finalCta.cta}</Button>
          </div>
        </PublicPageShell>
      </section>
    </div>
  );
}


function formatPremiumTitle(title) {
  if (title === 'See the full picture.') {
    return 'See the full picture.';
  }

  return title;
}


function formatHeroSubtitle(subtitle) {
  if (subtitle === 'Clarity for your calories and macros.') {
    return (
      <>
        Clarity for your calories
        <span className="fm-landing-hero__subtitle-break">and macros.</span>
      </>
    );
  }

  return subtitle;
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
