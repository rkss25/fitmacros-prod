import { useEffect } from 'react';

import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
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

export default function LandingScreen({
  onNavigateToLogin = null,
  onNavigateToFeatures = null,
  onNavigateToPricing = null,
}) {
  const content = getGrowthPageContent('home');

  useEffect(() => {
    trackEvent(analyticsEvents.landingViewed, { pathname: '/' });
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
    >
      <Card variant="hero" style={heroCardStyle}>
        <div style={ctaRowStyle}>
          <Button
            onClick={() => {
              trackEvent(analyticsEvents.signupEntryClicked, {
                page: 'homepage',
                cta: 'start_tracking',
                destination: '/login',
              });
              navigateTo('/login', onNavigateToLogin);
            }}
          >
            Start tracking
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              trackEvent(analyticsEvents.publicCtaClicked, {
                page: 'homepage',
                cta: 'view_features',
                destination: '/features',
              });
              navigateTo('/features', onNavigateToFeatures);
            }}
          >
            View features
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              trackEvent(analyticsEvents.publicCtaClicked, {
                page: 'homepage',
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

      <div style={highlightGridStyle}>
        {content.highlights.map((item) => (
          <Card key={item.title} variant="subtle" style={highlightCardStyle}>
            <div style={highlightTitleStyle}>{item.title}</div>
            <p style={highlightBodyStyle}>{item.body}</p>
          </Card>
        ))}
      </div>

      <Card variant="subtle" style={previewCardStyle}>
        <div style={previewTitleStyle}>What you can do inside fitmacros</div>
        <ul style={previewListStyle}>
          {content.featurePreview.map((item) => (
            <li key={item} style={previewListItemStyle}>
              {item}
            </li>
          ))}
        </ul>
      </Card>
    </ContentPageScreen>
  );
}

const heroCardStyle = {
  display: 'grid',
  gap: 'var(--space-3)',
};

const ctaRowStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 'var(--space-2)',
};

const highlightGridStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
};

const highlightCardStyle = {
  display: 'grid',
  gap: 'var(--space-1)',
};

const highlightTitleStyle = {
  fontSize: 'var(--type-size-title)',
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--type-color-card-title)',
};

const highlightBodyStyle = {
  margin: 0,
  color: 'var(--type-color-card-body)',
  fontSize: 'var(--type-size-body)',
  lineHeight: 'var(--line-height-loose)',
};

const previewCardStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

const previewTitleStyle = {
  fontSize: 'var(--type-size-title)',
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--type-color-card-title)',
};

const previewListStyle = {
  margin: 0,
  paddingLeft: 18,
  display: 'grid',
  gap: 8,
  color: 'var(--type-color-card-body)',
  fontSize: 'var(--type-size-body)',
  lineHeight: 'var(--line-height-loose)',
};

const previewListItemStyle = {
  paddingLeft: 2,
};
