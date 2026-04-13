import { useEffect } from 'react';
import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';
import { getGrowthPageContent } from './publicContentRuntime';
import PublicPageHeader from './components/layout/PublicPageHeader';
import PublicSection from './components/layout/PublicSection';
import PublicSectionIntro from './components/layout/PublicSectionIntro';
import PublicCtaBand from './components/layout/PublicCtaBand';

export default function FeaturesScreen({ onNavigateToLogin = null, onNavigateToPricing = null }) {
  const content = getGrowthPageContent('features');

  useEffect(() => {
    trackEvent(analyticsEvents.publicCtaClicked, { page: 'features', pathname: '/features' });
  }, []);

  function go(path, handler) {
    if (typeof handler === 'function') handler(path);
    else if (typeof window !== 'undefined') window.location.assign(path);
  }

  if (!content) return null;

  return (
    <div>
      <style>{css}</style>
      <PublicPageHeader eyebrow="Features" title={content.headline} description={content.subhead} />

      <PublicSection divider>
        <div style={{ display: 'grid', gap: 18 }}>
          {content.deepDives.map((item) => (
            <article key={item.num} className="fm-feature-row" style={rowCardStyle}>
              <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
                <div style={numStyle}>{item.num}</div>
                <div style={eyebrowStyle}>{item.eyebrow}</div>
                <h2 style={titleStyle}>{item.title}</h2>
                {item.tag ? <div style={tagStyle}>{item.tag}</div> : null}
              </div>
              <div style={{ display: 'grid', gap: 14 }}>
                <p style={bodyStyle}>{item.body}</p>
                <ul style={listStyle}>
                  {item.bullets.map((bullet) => <li key={bullet} style={listItemStyle}>{bullet}</li>)}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </PublicSection>

      <PublicSection divider tone="soft">
        <PublicSectionIntro eyebrow="Compare plans" title="Use Free for the real core workflow. Upgrade only when you need deeper tools." description="The public pages should make this distinction clear: Free is for actual use. Premium adds depth, planning, and fewer limits for the people who need them." />
        <div style={{ height: 28 }} />
        <div className="fm-compare-grid" style={compareGridStyle}>
          <article style={compareCardStyle}>
            <div style={eyebrowStyle}>Free</div>
            <h3 style={compareTitleStyle}>Core workflow</h3>
            <ul style={listStyle}>{content.freeFeatures.map((item) => <li key={item} style={listItemStyle}>{item}</li>)}</ul>
          </article>
          <article style={compareCardStyle}>
            <div style={eyebrowStyle}>Premium</div>
            <h3 style={compareTitleStyle}>Adds depth</h3>
            <ul style={listStyle}>{content.premiumFeatures.map((item) => <li key={item} style={listItemStyle}>{item}</li>)}</ul>
          </article>
        </div>
      </PublicSection>

      <PublicCtaBand
        title="See the workflow in context"
        description="Pricing and features should feel like one system, not disconnected landing fragments. Keep the structure calm and the decisions obvious."
        primaryLabel="Start tracking free"
        onPrimary={() => go('/login', onNavigateToLogin)}
        secondaryLabel="See pricing"
        onSecondary={() => go('/pricing', onNavigateToPricing)}
      />
    </div>
  );
}

const css = `
  @media (max-width: 900px) {
    .fm-feature-row, .fm-compare-grid { grid-template-columns: 1fr !important; }
  }
`;

const rowCardStyle = { display: 'grid', gridTemplateColumns: '240px minmax(0, 1fr)', gap: 28, padding: '24px 26px', border: '1px solid var(--border)', borderRadius: 14, background: 'var(--surface)' };
const compareGridStyle = { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 18 };
const compareCardStyle = { display: 'grid', gap: 12, padding: '24px 26px', border: '1px solid var(--border)', borderRadius: 14, background: 'var(--surface)' };
const numStyle = { width: 36, height: 36, borderRadius: 999, border: '1px solid var(--border-strong)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' };
const eyebrowStyle = { fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)' };
const titleStyle = { margin: 0, fontSize: 'clamp(20px, 2.4vw, 24px)', lineHeight: 1.18, letterSpacing: '-0.02em', color: 'var(--type-color-page-title)', fontWeight: 700 };
const compareTitleStyle = { margin: 0, fontSize: 20, lineHeight: 1.25, letterSpacing: '-0.02em', color: 'var(--type-color-card-title)', fontWeight: 700 };
const bodyStyle = { margin: 0, fontSize: 15, lineHeight: 1.75, color: 'var(--type-color-card-body)' };
const listStyle = { margin: 0, paddingLeft: 18, display: 'grid', gap: 9 };
const listItemStyle = { fontSize: 15, lineHeight: 1.7, color: 'var(--type-color-card-body)' };
const tagStyle = { width: 'fit-content', padding: '5px 10px', borderRadius: 999, border: '1px solid var(--border)', background: 'var(--surface)', fontSize: 12, fontWeight: 600, color: 'var(--text)' };
