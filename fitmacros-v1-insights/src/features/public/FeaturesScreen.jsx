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

export default function FeaturesScreen({
  onNavigateToLogin = null,
  onNavigateToPricing = null,
  primaryLabel = 'Start tracking',
  action = null,
}) {
  const content = getGrowthPageContent('features');

  useEffect(() => {
    trackEvent(analyticsEvents.featuresViewed, { pathname: '/features' });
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
      <Card variant="subtle" style={ctaCardStyle}>
        <div style={ctaCopyStyle}>
          <div style={ctaTitleStyle}>Ready to keep tracking simple?</div>
          <p style={ctaBodyStyle}>
            Start with the free core experience or compare premium planning tools before you jump in.
          </p>
        </div>

        <div style={ctaRowStyle}>
          <Button
            onClick={() => {
              trackEvent(analyticsEvents.signupEntryClicked, {
                page: 'features',
                cta: 'start_tracking',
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
                page: 'features',
                cta: 'view_pricing',
                destination: '/pricing',
              });
              navigateTo('/pricing', onNavigateToPricing);
            }}
          >
            View pricing
          </Button>
        </div>
      </Card>
    </ContentPageScreen>
  );
}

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
