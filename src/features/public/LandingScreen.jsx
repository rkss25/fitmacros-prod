import { useEffect } from 'react';
import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';
import { getGrowthPageContent } from './publicContentRuntime';
import PublicSection from './components/layout/PublicSection';
import PublicPageShell from './components/layout/PublicPageShell';
import PublicSectionIntro from './components/layout/PublicSectionIntro';
import PublicButton from './components/layout/PublicButton';
import PublicCtaBand from './components/layout/PublicCtaBand';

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

  return (
    <div>
      <section className="fm-landing-section">
        <PublicPageShell spacing="publicHero">
          <div className="fm-landing-hero">
            <div className="fm-landing-hero__content">
              <div className="fm-landing-store-cards" aria-label="Mobile app availability">
                <StoreBadge
                  platform="App Store"
                  eyebrow="Download on the"
                  title="App Store"
                  icon={<AppleIcon />}
                  badgeClassName="fm-landing-store-card--apple"
                />
                <StoreBadge
                  platform="Google Play"
                  eyebrow="GET IT ON"
                  title="Google Play"
                  icon={<PlayIcon />}
                  badgeClassName="fm-landing-store-card--play"
                />
              </div>
              <h1 className="fm-landing-hero__title">{content.heroHeadline}</h1>
              <p className="fm-landing-hero__subtitle">{content.heroSub}</p>
              <div className="fm-landing-hero__ctas">
                <PublicButton onClick={() => go('/login', onNavigateToLogin)}>{content.heroCtas?.[0]?.label || 'Start tracking free'}</PublicButton>
                <PublicButton variant="secondary" onClick={() => go('/features', onNavigateToFeatures)}>{content.heroCtas?.[1]?.label || "See what's inside"}</PublicButton>
              </div>
              <div className="fm-landing-hero__note">{content.heroNote}</div>
            </div>
          </div>
        </PublicPageShell>
      </section>

      <PublicSection divider density="tight">
        <div className="fm-landing-three-grid">
          {content.valueStrip.map((item) => (
            <article key={item.title} className="fm-landing-card fm-landing-card--simple">
              <div className="fm-landing-eyebrow">{item.eyebrow}</div>
              <h2 className="fm-landing-card__title">{item.title}</h2>
              <p className="fm-landing-card__body">{item.body}</p>
            </article>
          ))}
        </div>
      </PublicSection>

      <PublicSection divider>
        <div className="fm-landing-two-grid">
          <article className="fm-landing-card fm-landing-card--large">
            <div className="fm-landing-eyebrow">{content.philosophyLeft.eyebrow}</div>
            <h2 className="fm-landing-section-title">{content.philosophyLeft.title}</h2>
            {content.philosophyLeft.body.map((p) => <p key={p} className="fm-landing-card__body">{p}</p>)}
          </article>
          <article className="fm-landing-card fm-landing-card--large">
            <div className="fm-landing-eyebrow">{content.philosophyRight.eyebrow}</div>
            <h2 className="fm-landing-section-title">{content.philosophyRight.title}</h2>
            <ul className="fm-landing-list">
              {content.philosophyRight.bullets.map((item) => <li key={item} className="fm-landing-list__item">{item}</li>)}
            </ul>
          </article>
        </div>
      </PublicSection>

      <PublicSection divider>
        <PublicSectionIntro eyebrow="Inside fitmacros" title="A product surface built around repeatability" description="The strongest public page in the repo is About. The rest of the site should feel equally deliberate: calm spacing, useful hierarchy, and just enough visual structure to guide the eye." />
        <div className="fm-landing-section-spacer" />
        <div className="fm-landing-feature-grid">
          {content.featureCards.map((item) => (
            <article key={item.num} className="fm-landing-card fm-landing-card--feature">
              <div className="fm-landing-feature__num">{item.num}</div>
              <div className="fm-landing-feature__title">{item.title}</div>
              <p className="fm-landing-card__body">{item.body}</p>
            </article>
          ))}
        </div>
      </PublicSection>

      <PublicCtaBand
        title="Ready to track smarter?"
        description="Start free. No credit card, no commitment. Upgrade when it makes sense."
        primaryLabel="Start tracking free"
        onPrimary={() => go('/login', onNavigateToLogin)}
      />
    </div>
  );
}

function StoreBadge({ icon, eyebrow, title, platform, badgeClassName = '' }) {
  return (
    <div
      className={[
        'fm-landing-store-card',
        badgeClassName,
      ].filter(Boolean).join(' ')}
      aria-label={`${platform} badge`}
      title={`${platform} coming soon`}
    >
      <div className="fm-landing-store-card__icon">{icon}</div>
      <div className="fm-landing-store-card__copy">
        <span className="fm-landing-store-card__eyebrow">{eyebrow}</span>
        <span className="fm-landing-store-card__title">{title}</span>
      </div>
    </div>
  );
}

function AppleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 512 512" aria-hidden="true">
      <path fill="#00a1ff" d="M95.9 48.3c-9.8 5.3-15.9 16-15.9 30.4v354.6c0 14.4 6.1 25.1 15.9 30.4L286.8 256 95.9 48.3z"/>
      <path fill="#00c853" d="M286.8 256 95.9 48.3c7.3-3.9 16.7-3.7 27.1 2.2l243.8 138.4L286.8 256z"/>
      <path fill="#ffca28" d="M366.8 188.9 286.8 256l80 67.1 43.1-24.5c29.5-16.8 29.5-68.4 0-85.2l-43.1-24.5z"/>
      <path fill="#ff1744" d="M286.8 256 95.9 463.7c7.3 3.9 16.7 3.7 27.1-2.2l243.8-138.4L286.8 256z"/>
    </svg>
  );
}