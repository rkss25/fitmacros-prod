import { useEffect } from 'react';
import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';
import { getGrowthPageContent } from './publicContentRuntime';
import PublicPageHeader from './components/layout/PublicPageHeader';
import PublicSection from './components/layout/PublicSection';
import PublicSectionIntro from './components/layout/PublicSectionIntro';
import PublicCard from './components/layout/PublicCard';
import PublicCtaBand from './components/layout/PublicCtaBand';
import { getArticlePath } from './articles/articleRegistry';
import { handlePublicNavigationEvent, navigatePublicPath } from './publicNavigation';

export default function FeaturesScreen({ onNavigateToLogin = null, onNavigateToPricing = null, onNavigateToArticle = null }) {
  const content = getGrowthPageContent('features');

  useEffect(() => {
    trackEvent(analyticsEvents.featuresViewed, { pathname: '/features' });
  }, []);

  if (!content) return null;

  return (
    <div>
      <PublicPageHeader eyebrow="Features" title={content.headline} description={content.subhead} />

      <PublicSection divider>
        <PublicSectionIntro eyebrow="Core workflow" title="The parts that make daily tracking repeatable." description="Each feature exists to reduce friction around the same loop: log faster, understand your day, reuse what repeats, and review patterns over time." />
        <div className="fm-public-section-spacer" />
        <div className="fm-public-card-grid fm-public-card-grid--feature">
          {content.deepDives.map((item) => (
            <PublicCard
              key={item.num}
              variant="default"
              eyebrow={`${item.num} · ${item.eyebrow}`}
              title={item.title}
              body={item.body}
              bullets={item.bullets}
            >
              {item.tag ? <span className="fm-public-card-tag">{item.tag}</span> : null}
            </PublicCard>
          ))}
        </div>
      </PublicSection>

      <PublicSection divider density="tight">
        <PublicSectionIntro
          eyebrow="Learn the reasoning"
          title="Use the data, not just the dashboard."
          description="These public guides explain how fitmacros separates a target problem from an execution problem, handles incomplete logs, and reads weight evidence without turning one noisy day into a plan change."
        />
        <div className="fm-public-section-spacer" />
        <div className="fm-public-trust-links">
          {(content.learningGuides || []).map((guide) => {
            const href = getArticlePath(guide.slug);
            return (
              <a
                key={guide.slug}
                href={href}
                className="fm-public-inline-link"
                onClick={(event) => handlePublicNavigationEvent(
                  event,
                  href,
                  typeof onNavigateToArticle === 'function' ? () => onNavigateToArticle(guide.slug) : null
                )}
              >
                {guide.label} →
              </a>
            );
          })}
        </div>
      </PublicSection>

      <PublicSection divider tone="soft">
        <PublicSectionIntro eyebrow="Free vs Premium" title="Start with the real core product. Upgrade for depth." description="Free covers the baseline workflow. Premium adds longer ranges, automation, deeper insight, planning, and an ad-free experience." />
        <div className="fm-public-section-spacer" />
        <div className="fm-public-card-grid fm-public-card-grid--two">
          <PublicCard variant="default" eyebrow="Free" title="Core tracking" bullets={content.freeFeatures} />
          <PublicCard variant="default" eyebrow="Premium" title="Deeper tools" bullets={content.premiumFeatures} />
        </div>
      </PublicSection>

      <PublicCtaBand
        title="See the workflow in context."
        description="Pricing and features should feel like one clear public system: free to start, premium when the deeper tools matter."
        primaryLabel="Start Free"
        onPrimary={() => navigatePublicPath('/login', onNavigateToLogin)}
        secondaryLabel="See Pricing"
        onSecondary={() => navigatePublicPath('/pricing', onNavigateToPricing)}
      />
    </div>
  );
}
