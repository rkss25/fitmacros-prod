import { useEffect } from 'react';

import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import ContentPageScreen from '../../components/layout/ContentPageScreen';
import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';
import { getGrowthPageContent } from './publicContentRuntime';

function navigateTo(pathname, onNavigate) {
  if (typeof onNavigate === 'function') {
    onNavigate(pathname);
    return;
  }

  if (typeof window !== 'undefined') {
    window.location.assign(pathname);
  }
}

export default function PricingScreen({
  onNavigateToLogin = null,
  onNavigateToFeatures = null,
  primaryLabel = 'Start free',
  action = null,
}) {
  const content = getGrowthPageContent('pricing');

  useEffect(() => {
    trackEvent(analyticsEvents.pricingViewed, { pathname: '/pricing' });
  }, []);

  if (!content) {
    return null;
  }

  return (
    <ContentPageScreen
      eyebrow={content.eyebrow}
      title={content.title}
      description={content.description}
      sections={content.sections}
      action={action}
    >
      <div style={planGridStyle}>
        <PlanCard title={content.freePlan.title} description={content.freePlan.description} bullets={content.freePlan.bullets} />
        <PlanCard title={content.premiumPlan.title} description={content.premiumPlan.description} bullets={content.premiumPlan.bullets} accent />
      </div>

      <Card variant="subtle" style={ctaCardStyle}>
        <div style={ctaCopyStyle}>
          <div style={ctaTitleStyle}>Start with the plan that matches where you are now.</div>
          <p style={ctaBodyStyle}>
            fitmacros keeps the free experience useful, then adds more planning depth when Premium becomes worth it.
          </p>
        </div>

        <div style={ctaRowStyle}>
          <Button
            onClick={() => {
              trackEvent(analyticsEvents.pricingCtaClicked, {
                page: 'pricing',
                cta: 'start_free',
                destination: '/login',
              });
              trackEvent(analyticsEvents.signupEntryClicked, {
                page: 'pricing',
                cta: 'start_free',
                destination: '/login',
              });
              navigateTo('/login', onNavigateToLogin);
            }}
          >
            {primaryLabel}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              trackEvent(analyticsEvents.publicCtaClicked, {
                page: 'pricing',
                cta: 'view_features',
                destination: '/features',
              });
              navigateTo('/features', onNavigateToFeatures);
            }}
          >
            View features
          </Button>
        </div>
      </Card>
    </ContentPageScreen>
  );
}

function PlanCard({ title, description, bullets, accent = false }) {
  return (
    <Card variant={accent ? 'hero' : 'subtle'} style={planCardStyle}>
      <div style={planTitleStyle}>{title}</div>
      <p style={planDescriptionStyle}>{description}</p>
      <ul style={bulletListStyle}>
        {bullets.map((bullet) => (
          <li key={bullet} style={bulletItemStyle}>
            {bullet}
          </li>
        ))}
      </ul>
    </Card>
  );
}

const planGridStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
};

const planCardStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

const planTitleStyle = {
  fontSize: 'var(--type-size-page-title)',
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--type-color-card-title)',
};

const planDescriptionStyle = {
  margin: 0,
  color: 'var(--type-color-card-body)',
  fontSize: 'var(--type-size-body)',
  lineHeight: 'var(--line-height-loose)',
};

const bulletListStyle = {
  margin: 0,
  paddingLeft: 18,
  display: 'grid',
  gap: 8,
  color: 'var(--type-color-card-body)',
  fontSize: 'var(--type-size-body)',
  lineHeight: 'var(--line-height-loose)',
};

const bulletItemStyle = {
  paddingLeft: 2,
};

const ctaCardStyle = {
  display: 'grid',
  gap: 'var(--space-3)',
};

const ctaCopyStyle = {
  display: 'grid',
  gap: 'var(--space-1)',
};

const ctaTitleStyle = {
  fontSize: 'var(--type-size-title)',
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--type-color-card-title)',
};

const ctaBodyStyle = {
  margin: 0,
  color: 'var(--type-color-card-body)',
  fontSize: 'var(--type-size-body)',
  lineHeight: 'var(--line-height-loose)',
};

const ctaRowStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 'var(--space-2)',
};
