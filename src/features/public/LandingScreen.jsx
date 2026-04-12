import { useEffect } from 'react';
import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';
import { getGrowthPageContent } from './publicContentRuntime';
import PublicHero from './components/layout/PublicHero';
import PublicGrid from './components/layout/PublicGrid';
import PublicCard from './components/layout/PublicCard';

export default function LandingScreen({
  onNavigateToLogin = null,
  onNavigateToFeatures = null,
  onNavigateToPricing = null,
}) {
  const content = getGrowthPageContent('home');

  useEffect(() => {
    trackEvent(analyticsEvents.landingViewed, { pathname: '/' });
  }, []);

  if (!content) return null;

  function goToLogin() {
    trackEvent(analyticsEvents.signupEntryClicked, { page: 'homepage', cta: 'start_tracking', destination: '/login' });
    if (typeof onNavigateToLogin === 'function') onNavigateToLogin('/login');
    else if (typeof window !== 'undefined') window.location.assign('/login');
  }

  function goToFeatures() {
    trackEvent(analyticsEvents.publicCtaClicked, { page: 'homepage', cta: 'view_features', destination: '/features' });
    if (typeof onNavigateToFeatures === 'function') onNavigateToFeatures('/features');
    else if (typeof window !== 'undefined') window.location.assign('/features');
  }

  return (
    <div style={pageStyle}>
      {/* ── HERO ── */}
      <PublicHero
        tag={content.heroTag}
        headline={content.heroHeadline}
        sub={content.heroSub}
        ctas={[
          { label: content.heroCtas[0].label, variant: 'primary', onClick: goToLogin },
          { label: content.heroCtas[1].label, variant: 'secondary', onClick: goToFeatures },
        ]}
        note={content.heroNote}
      />

      {/* ── VALUE STRIP ── */}
      <PublicGrid cols={3} divided>
        {content.valueStrip.map((item) => (
          <PublicCard
            key={item.eyebrow}
            variant="value"
            eyebrow={item.eyebrow}
            title={item.title}
            body={item.body}
          />
        ))}
      </PublicGrid>

      {/* ── PHILOSOPHY SPLIT ── */}
      <div className="fm-phil-wrap" style={philosophyShellStyle}>
        <style>{philosophyCSS}</style>
        <div className="fm-phil-col" style={philColStyle}>
          <div style={secEyebrowStyle}>{content.philosophyLeft.eyebrow}</div>
          <div style={secTitleStyle}>{content.philosophyLeft.title}</div>
          {content.philosophyLeft.body.map((para, i) => (
            <p key={i} style={secBodyStyle}>{para}</p>
          ))}
        </div>
        <div className="fm-phil-col" style={philColStyle}>
          <div style={secEyebrowStyle}>{content.philosophyRight.eyebrow}</div>
          <div style={secTitleStyle}>{content.philosophyRight.title}</div>
          <ul style={pillListStyle}>
            {content.philosophyRight.bullets.map((item, i) => (
              <li key={i} style={pillRowStyle}>
                <span style={pillDotStyle} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ── FEATURE GRID ── */}
      <PublicGrid cols={2} divided>
        {content.featureCards.map((card) => (
          <div key={card.num} style={featCardStyle}>
            <div style={featNumStyle}>{card.num}</div>
            <div style={featTitleStyle}>{card.title}</div>
            <p style={featBodyStyle}>{card.body}</p>
          </div>
        ))}
      </PublicGrid>
    </div>
  );
}

// ── STYLES ────────────────────────────────────────────────────────────────────

const pageStyle = {
  display: 'grid',
  gap: 0,
  width: '100%',
};

// Philosophy section — 2-col with responsive collapse
const philosophyCSS = `
  .fm-phil-wrap {
    display: grid;
    grid-template-columns: 1fr 1fr;
    border-bottom: 1px solid var(--border);
    border-top: 1px solid var(--border);
  }
  .fm-phil-col:first-child {
    border-right: 1px solid var(--border);
  }
  @media (max-width: 768px) {
    .fm-phil-wrap {
      grid-template-columns: 1fr;
    }
    .fm-phil-col:first-child {
      border-right: none;
      border-bottom: 1px solid var(--border);
    }
  }
`;

const philosophyShellStyle = {
  display: 'grid',
  borderBottom: '1px solid var(--border)',
  borderTop: '1px solid var(--border)',
};

const philColStyle = {
  padding: '44px 36px',
  display: 'grid',
  gap: 12,
  alignContent: 'start',
};

const secEyebrowStyle = {
  fontSize: 'var(--type-size-caption)',
  fontWeight: 'var(--font-weight-semibold)',
  letterSpacing: '0.07em',
  textTransform: 'uppercase',
  color: 'var(--text-muted)',
  opacity: 0.8,
};

const secTitleStyle = {
  fontSize: 'var(--type-size-title-lg)',
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--type-color-page-title)',
  lineHeight: 'var(--line-height-snug)',
  letterSpacing: '-0.015em',
};

const secBodyStyle = {
  margin: 0,
  fontSize: 'var(--type-size-body)',
  color: 'var(--type-color-page-description)',
  lineHeight: 'var(--line-height-loose)',
};

const pillListStyle = {
  margin: 0,
  padding: 0,
  listStyle: 'none',
  display: 'grid',
  gap: 10,
  marginTop: 4,
};

const pillRowStyle = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 10,
  fontSize: 'var(--type-size-body)',
  color: 'var(--type-color-card-body)',
  lineHeight: 'var(--line-height-relaxed)',
};

const pillDotStyle = {
  width: 5,
  height: 5,
  borderRadius: '50%',
  background: 'var(--text-muted)',
  opacity: 0.45,
  flexShrink: 0,
  marginTop: 8,
};

// Feature grid cells — inline styles for padding/typography since PublicGrid handles borders
const featCardStyle = {
  padding: '32px 28px',
  display: 'grid',
  gap: 10,
  alignContent: 'start',
};

const featNumStyle = {
  fontSize: 'var(--type-size-caption)',
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--text-muted)',
  opacity: 0.4,
  letterSpacing: '0.05em',
};

const featTitleStyle = {
  fontSize: 'var(--type-size-body-strong)',
  fontWeight: 'var(--font-weight-semibold)',
  color: 'var(--type-color-card-title)',
  lineHeight: 'var(--line-height-snug)',
};

const featBodyStyle = {
  margin: 0,
  fontSize: 'var(--type-size-body)',
  color: 'var(--type-color-card-body)',
  lineHeight: 'var(--line-height-loose)',
};
