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
      <style>{css}</style>
      <section style={{ width: '100%' }}>
        <PublicPageShell>
          <div className="fm-landing-hero" style={heroWrapStyle}>
            <div className="fm-hero-content" style={{ display: 'grid', gap: 20, minWidth: 0 }}>
              <div style={tagStyle}><span style={tagDotStyle} /><AppleIcon /><span>iOS</span><span style={{ color: 'var(--text-muted)', fontSize: 11 }}>&</span><PlayIcon /><span>Android coming soon</span></div>
              <h1 className="fm-hero-h1" style={heroTitleStyle}>{content.heroHeadline}</h1>
              <p className="fm-hero-sub" style={heroBodyStyle}>{content.heroSub}</p>
              <div className="fm-hero-ctas" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <PublicButton onClick={() => go('/login', onNavigateToLogin)}>{content.heroCtas?.[0]?.label || 'Start tracking free'}</PublicButton>
                <PublicButton variant="secondary" onClick={() => go('/features', onNavigateToFeatures)}>{content.heroCtas?.[1]?.label || "See what's inside"}</PublicButton>
              </div>
              <div style={heroNoteStyle}>{content.heroNote}</div>
            </div>
            <div className="fm-hero-visual" style={visualShellStyle}>
              <div style={phoneFrameStyle}>
                <div style={phoneHeaderStyle}><span>Today</span><span>Mon, Apr 14</span></div>
                <div style={ringWrapStyle}>
                  <div style={ringStyle}><div style={ringInnerStyle}><strong>1,847</strong><span>of 2,200 kcal</span></div></div>
                  <div style={{ display: 'grid', gap: 12, minWidth: 0 }}>
                    {[
                      ['Protein', '72%'],
                      ['Carbs', '65%'],
                      ['Fat', '61%'],
                    ].map(([label, value]) => (
                      <div key={label} style={{ display: 'grid', gap: 6 }}>
                        <div style={metricRowStyle}><span>{label}</span><span>{value}</span></div>
                        <div style={metricBarStyle}><span style={{ ...metricBarFillStyle, width: value }} /></div>
                      </div>
                    ))}
                  </div>
                </div>
                <div style={{ display: 'grid', gap: 12 }}>
                  {[
                    ['Breakfast', '486 kcal'],
                    ['Lunch', '612 kcal'],
                    ['Dinner', '749 kcal'],
                  ].map(([meal, kcal]) => (
                    <div key={meal} style={mealRowStyle}><span>{meal}</span><span>{kcal}</span></div>
                  ))}
                </div>
                <div style={adherenceStyle}>91% adherence this week</div>
              </div>
            </div>
          </div>
        </PublicPageShell>
      </section>

      <PublicSection divider density="tight">
        <div className="fm-three-grid" style={threeGridStyle}>
          {content.valueStrip.map((item) => (
            <article key={item.title} style={simpleCardStyle}>
              <div style={eyebrowStyle}>{item.eyebrow}</div>
              <h2 style={cardTitleStyle}>{item.title}</h2>
              <p style={cardBodyStyle}>{item.body}</p>
            </article>
          ))}
        </div>
      </PublicSection>

      <PublicSection divider>
        <div className="fm-two-grid" style={twoGridStyle}>
          <article style={largeCardStyle}>
            <div style={eyebrowStyle}>{content.philosophyLeft.eyebrow}</div>
            <h2 style={sectionTitleStyle}>{content.philosophyLeft.title}</h2>
            {content.philosophyLeft.body.map((p) => <p key={p} style={cardBodyStyle}>{p}</p>)}
          </article>
          <article style={largeCardStyle}>
            <div style={eyebrowStyle}>{content.philosophyRight.eyebrow}</div>
            <h2 style={sectionTitleStyle}>{content.philosophyRight.title}</h2>
            <ul style={listStyle}>{content.philosophyRight.bullets.map((item) => <li key={item} style={listItemStyle}>{item}</li>)}</ul>
          </article>
        </div>
      </PublicSection>

      <PublicSection divider>
        <PublicSectionIntro eyebrow="Inside fitmacros" title="A product surface built around repeatability" description="The strongest public page in the repo is About. The rest of the site should feel equally deliberate: calm spacing, useful hierarchy, and just enough visual structure to guide the eye." />
        <div style={{ height: 28 }} />
        <div className="fm-about-cards-like" style={featureGridStyle}>
          {content.featureCards.map((item) => (
            <article key={item.num} style={featureCellStyle}>
              <div style={featureNumStyle}>{item.num}</div>
              <div style={featureTitleStyle}>{item.title}</div>
              <p style={cardBodyStyle}>{item.body}</p>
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

// ── STORE BADGE ICONS ─────────────────────────────────────────────────────────
function AppleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
    </svg>
  );
}
function PlayIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M3.61 1.81L3.6 1.82l8.01 8.02 2.35-2.35L4.54.71c-.31-.17-.64-.22-.93-.1V1.81zM20.16 10.47l-3.18-1.82-2.6 2.6 2.6 2.6 3.19-1.83c.53-.31.82-.77.82-1.28s-.29-.96-.83-1.27zM3.6 22.18l.01.01c.29.12.62.07.93-.1l9.42-5.56-2.35-2.35L3.6 22.18zM2.06 2.85c-.04.15-.06.32-.06.5v17.3c0 .18.02.35.06.5L12 12 2.06 2.85z"/>
    </svg>
  );
}

const css = `
  @media (max-width: 900px) {
    .fm-landing-hero { grid-template-columns: 1fr !important; gap: 40px !important; padding: 56px 0 48px !important; }
    .fm-hero-visual { display: none !important; }
    .fm-hero-content { text-align: center !important; align-items: center !important; justify-items: center !important; }
    .fm-hero-ctas { justify-content: center !important; }
    .fm-three-grid, .fm-two-grid, .fm-about-cards-like { grid-template-columns: 1fr !important; }
  }
  @media (max-width: 768px) {
    .fm-hero-h1 { font-size: clamp(26px, 7vw, 34px) !important; }
    .fm-hero-sub { font-size: 15px !important; }
    .fm-hero-ctas { flex-direction: column !important; align-items: stretch !important; }
  }
  @media (max-width: 480px) { .fm-hero-h1 { font-size: clamp(24px, 8vw, 28px) !important; } }
`;

const heroWrapStyle = { display: 'grid', gridTemplateColumns: 'minmax(0, 1.1fr) minmax(300px, 400px)', gap: 56, alignItems: 'center', padding: '64px 0 56px' };
const tagStyle = { display: 'inline-flex', alignItems: 'center', gap: 8, width: 'fit-content', padding: '6px 14px', borderRadius: 999, border: '1px solid var(--border)', fontSize: 12, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--text-muted)' };
const tagDotStyle = { width: 7, height: 7, borderRadius: '50%', background: 'var(--success)', flexShrink: 0 };
const heroTitleStyle = { margin: 0, fontSize: 'clamp(38px, 5.6vw, 64px)', lineHeight: 0.98, letterSpacing: '-0.05em', color: 'var(--type-color-page-title)', fontWeight: 700, maxWidth: 760 };
const heroBodyStyle = { margin: 0, maxWidth: 620, fontSize: 18, lineHeight: 1.75, color: 'var(--type-color-page-description)' };
const heroNoteStyle = { fontSize: 13, color: 'var(--text-muted)' };
const visualShellStyle = { display: 'flex', justifyContent: 'center' };
const phoneFrameStyle = { width: '100%', maxWidth: 348, padding: 22, borderRadius: 28, overflow: 'hidden', background: 'linear-gradient(180deg, color-mix(in srgb, var(--surface) 96%, transparent), color-mix(in srgb, var(--surface-soft) 70%, transparent))', border: '1px solid var(--border)', boxShadow: '0 20px 48px rgba(0,0,0,0.22)', display: 'grid', gap: 18 };
const phoneHeaderStyle = { display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600, color: 'var(--text)' };
const ringWrapStyle = { display: 'grid', gridTemplateColumns: '104px minmax(0,1fr)', gap: 18, alignItems: 'center' };
const ringStyle = { width: 104, height: 104, borderRadius: '50%', border: '8px solid color-mix(in srgb, var(--button-bg) 82%, white 18%)', borderRightColor: 'var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const ringInnerStyle = { display: 'grid', gap: 2, textAlign: 'center', fontSize: 11, color: 'var(--text-muted)' };
const metricRowStyle = { display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)' };
const metricBarStyle = { width: '100%', height: 7, borderRadius: 999, background: 'var(--surface-soft)', overflow: 'hidden' };
const metricBarFillStyle = { display: 'block', height: '100%', borderRadius: 999, background: 'var(--button-bg)' };
const mealRowStyle = { display: 'flex', justifyContent: 'space-between', gap: 16, fontSize: 13, color: 'var(--type-color-card-body)', paddingBottom: 10, borderBottom: '1px solid color-mix(in srgb, var(--border) 72%, transparent)' };
const adherenceStyle = { width: 'fit-content', justifySelf: 'end', padding: '8px 14px', borderRadius: 999, border: '1px solid var(--border)', background: 'var(--surface)', fontSize: 12, fontWeight: 600, color: 'var(--text)' };
const threeGridStyle = { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 18 };
const twoGridStyle = { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 18 };
const simpleCardStyle = { display: 'grid', gap: 10, padding: '24px 26px', border: '1px solid var(--border)', borderRadius: 14, background: 'var(--surface)' };
const largeCardStyle = { display: 'grid', gap: 12, padding: '28px 30px', border: '1px solid var(--border)', borderRadius: 14, background: 'var(--surface)', alignContent: 'start' };
const eyebrowStyle = { fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)' };
const cardTitleStyle = { margin: 0, fontSize: 18, lineHeight: 1.3, color: 'var(--type-color-card-title)', fontWeight: 700, letterSpacing: '-0.02em' };
const sectionTitleStyle = { margin: 0, fontSize: 'clamp(20px, 2.5vw, 24px)', lineHeight: 1.2, color: 'var(--type-color-card-title)', fontWeight: 700, letterSpacing: '-0.02em' };
const cardBodyStyle = { margin: 0, fontSize: 15, lineHeight: 1.75, color: 'var(--type-color-card-body)' };
const listStyle = { margin: 0, paddingLeft: 18, display: 'grid', gap: 8 };
const listItemStyle = { fontSize: 15, lineHeight: 1.7, color: 'var(--type-color-card-body)' };
const featureGridStyle = { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1, background: 'var(--border)', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden' };
const featureCellStyle = { display: 'grid', gap: 10, alignContent: 'start', padding: '28px 26px', background: 'var(--bg)' };
const featureNumStyle = { fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', opacity: 0.5, letterSpacing: '0.06em' };
const featureTitleStyle = { fontSize: 15, fontWeight: 700, lineHeight: 1.35, color: 'var(--type-color-card-title)' };
