import { useEffect } from 'react';
import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';
import { getGrowthPageContent } from './publicContentRuntime';

export default function FeaturesScreen({ onNavigateToLogin = null, onNavigateToPricing = null }) {
  const content = getGrowthPageContent('features');

  useEffect(() => {
    trackEvent(analyticsEvents.featuresViewed, { pathname: '/features' });
  }, []);

  if (!content) return null;

  function go(path, fn) {
    if (typeof fn === 'function') fn(path);
    else if (typeof window !== 'undefined') window.location.assign(path);
  }

  return (
    <div style={pageStyle}>
      <style>{css}</style>

      {/* PAGE HEADER */}
      <div style={pageHeaderStyle}>
        <div style={eyebrowStyle}>Features</div>
        <h1 className="fm-feat-h1" style={h1BaseStyle}>{content.headline}</h1>
        <p style={subheadStyle}>{content.subhead}</p>
      </div>

      {/* FEATURE DEEP-DIVES */}
      <div style={deepDivesStyle}>
        {content.deepDives.map((item, i) => (
          <div key={item.num} className="fm-feat-row" style={i % 2 === 1 ? { ...featRowStyle, background: 'var(--surface-soft)' } : featRowStyle}>
            <div style={featRowInnerStyle}>
              <div style={featRowTextStyle}>
                <div style={featRowMetaStyle}>
                  <span style={featNumStyle}>{item.num}</span>
                  <span style={featTagStyle}>{item.tag}</span>
                </div>
                <div style={featEyebrowStyle}>{item.eyebrow}</div>
                <h2 style={featH2Style}>{item.title}</h2>
                <p style={featBodyStyle}>{item.body}</p>
                <ul style={featBulletsStyle}>
                  {item.bullets.map((b) => (
                    <li key={b} style={featBulletItemStyle}>
                      <span style={checkStyle}>✓</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="fm-feat-visual" style={featVisualStyle}>
                <FeatureVisual num={item.num} eyebrow={item.eyebrow} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* FREE VS PREMIUM COMPARISON */}
      <div style={comparisonStyle}>
        <div style={comparisonInnerStyle}>
          <div style={compHeaderStyle}>
            <h2 style={compTitleStyle}>Free vs Premium</h2>
            <p style={compSubStyle}>Everything you need is free. Premium adds depth for the people who want it.</p>
          </div>
          <div className="fm-comp-grid" style={compGridStyle}>
            <div style={compColStyle}>
              <div style={compColHeadStyle}>
                <span style={freeBadgeStyle}>Free</span>
                <span style={compPriceStyle}>$0 forever</span>
              </div>
              {content.freeFeatures.map((f) => (
                <div key={f} style={compFeatureRowStyle}>
                  <span style={checkStyle}>✓</span>
                  <span style={compFeatureTextStyle}>{f}</span>
                </div>
              ))}
              <button style={ctaSecStyle} onClick={() => go('/login', onNavigateToLogin)}>Start for free</button>
            </div>
            <div style={{ ...compColStyle, ...compColHighStyle }}>
              <div style={compColHeadStyle}>
                <span style={premBadgeStyle}>Premium</span>
                <span style={compPriceStyle}>$X / month</span>
              </div>
              {content.premiumFeatures.map((f) => (
                <div key={f} style={compFeatureRowStyle}>
                  <span style={{ ...checkStyle, color: 'var(--text)' }}>✓</span>
                  <span style={compFeatureTextStyle}>{f}</span>
                </div>
              ))}
              <button style={ctaPrimStyle} onClick={() => go('/login', onNavigateToLogin)}>Start tracking free</button>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM CTA */}
      <div style={bottomCtaStyle}>
        <div style={bottomCtaInnerStyle}>
          <div>
            <h2 style={bottomCtaHeadStyle}>See pricing in full detail</h2>
            <p style={bottomCtaSubStyle}>Compare free and premium side by side with no ambiguity.</p>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button style={ctaSecStyle} onClick={() => go('/pricing', onNavigateToPricing)}>View pricing</button>
            <button style={ctaPrimStyle} onClick={() => go('/login', onNavigateToLogin)}>Start tracking free</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── FEATURE VISUAL — contextual SVG for each feature ──────────────────────────
function FeatureVisual({ num, eyebrow }) {
  const colors = { protein: '#60a5fa', carbs: '#58b368', fat: '#f5c542' };
  if (num === '01') {
    return (
      <svg viewBox="0 0 260 200" style={visSvgStyle} aria-hidden="true">
        <rect width="260" height="200" rx="12" fill="var(--surface)"/>
        <text x="20" y="30" fill="var(--text-muted)" fontSize="10" fontWeight="600" fontFamily="system-ui" letterSpacing="0.06em">TODAY'S MACROS</text>
        {[
          { label: 'Calories', val: '1,847', total: '2,200', pct: 84, color: 'var(--accent)', y: 55 },
          { label: 'Protein', val: '142g', total: '165g', pct: 86, color: colors.protein, y: 95 },
          { label: 'Carbs', val: '196g', total: '240g', pct: 82, color: colors.carbs, y: 135 },
          { label: 'Fat', val: '52g', total: '70g', pct: 74, color: colors.fat, y: 175 },
        ].map((m) => (
          <g key={m.label}>
            <text x="20" y={m.y - 10} fill="var(--text-muted)" fontSize="9" fontFamily="system-ui">{m.label}</text>
            <text x="240" y={m.y - 10} fill="var(--text)" fontSize="9" fontFamily="system-ui" textAnchor="end">{m.val} / {m.total}</text>
            <rect x="20" y={m.y} width="220" height="8" rx="4" fill="var(--surface-alt)"/>
            <rect x="20" y={m.y} width={220 * m.pct / 100} height="8" rx="4" fill={m.color}/>
          </g>
        ))}
      </svg>
    );
  }
  if (num === '02') {
    return (
      <svg viewBox="0 0 260 200" style={visSvgStyle} aria-hidden="true">
        <rect width="260" height="200" rx="12" fill="var(--surface)"/>
        <text x="20" y="30" fill="var(--text-muted)" fontSize="10" fontWeight="600" fontFamily="system-ui" letterSpacing="0.06em">MY TEMPLATES</text>
        {[
          { name: 'Chicken rice bowl', kcal: '612 kcal', icon: '🍚', y: 50 },
          { name: 'Morning oats + shake', kcal: '486 kcal', icon: '🥣', y: 96 },
          { name: 'Salmon + sweet potato', kcal: '749 kcal', icon: '🐟', y: 142 },
        ].map((t) => (
          <g key={t.name}>
            <rect x="20" y={t.y} width="220" height="38" rx="8" fill="var(--surface-elevated)"/>
            <text x="34" y={t.y + 15} fontSize="16" fontFamily="system-ui">{t.icon}</text>
            <text x="58" y={t.y + 15} fill="var(--text)" fontSize="11" fontWeight="600" fontFamily="system-ui">{t.name}</text>
            <text x="58" y={t.y + 28} fill="var(--text-muted)" fontSize="9" fontFamily="system-ui">{t.kcal}</text>
            <text x="228" y={t.y + 22} fill="var(--text-muted)" fontSize="18" fontFamily="system-ui" textAnchor="middle">+</text>
          </g>
        ))}
      </svg>
    );
  }
  if (num === '03') {
    return (
      <svg viewBox="0 0 260 200" style={visSvgStyle} aria-hidden="true">
        <rect width="260" height="200" rx="12" fill="var(--surface)"/>
        <text x="20" y="30" fill="var(--text-muted)" fontSize="10" fontWeight="600" fontFamily="system-ui" letterSpacing="0.06em">THIS WEEK</text>
        {['M','T','W','T','F','S','S'].map((d, i) => {
          const pcts = [88, 94, 76, 100, 92, 85, 60];
          const h = Math.round(pcts[i] * 0.9);
          const x = 20 + i * 32;
          const active = i === 4;
          return (
            <g key={i}>
              <rect x={x} y={160 - h} width="22" height={h} rx="4" fill={active ? 'var(--accent)' : pcts[i] >= 90 ? 'var(--success)' : 'var(--surface-alt)'}/>
              <text x={x + 11} y="175" textAnchor="middle" fill={active ? 'var(--text)' : 'var(--text-muted)'} fontSize="9" fontFamily="system-ui">{d}</text>
              <text x={x + 11} y={153 - h} textAnchor="middle" fill="var(--text-muted)" fontSize="8" fontFamily="system-ui">{pcts[i]}%</text>
            </g>
          );
        })}
        <text x="20" y="192" fill="var(--text-muted)" fontSize="9" fontFamily="system-ui">Avg adherence: 85% this week</text>
      </svg>
    );
  }
  if (num === '04') {
    return (
      <svg viewBox="0 0 260 200" style={visSvgStyle} aria-hidden="true">
        <rect width="260" height="200" rx="12" fill="var(--surface)"/>
        <text x="20" y="30" fill="var(--text-muted)" fontSize="10" fontWeight="600" fontFamily="system-ui" letterSpacing="0.06em">INSIGHTS</text>
        {[
          { label: 'Protein dips on weekends', severity: 'medium', y: 50 },
          { label: 'Friday calories consistently high', severity: 'low', y: 90 },
          { label: 'Strong Mon–Thu consistency', severity: 'good', y: 130 },
          { label: 'Carb target met 6 of 7 days', severity: 'good', y: 165 },
        ].map((ins) => {
          const dot = ins.severity === 'good' ? '#22c55e' : ins.severity === 'medium' ? '#f59e0b' : 'var(--text-muted)';
          return (
            <g key={ins.label}>
              <circle cx="30" cy={ins.y + 8} r="5" fill={dot}/>
              <text x="44" y={ins.y + 13} fill="var(--text)" fontSize="11" fontFamily="system-ui">{ins.label}</text>
            </g>
          );
        })}
      </svg>
    );
  }
  // 05 — projection
  return (
    <svg viewBox="0 0 260 200" style={visSvgStyle} aria-hidden="true">
      <rect width="260" height="200" rx="12" fill="var(--surface)"/>
      <text x="20" y="30" fill="var(--text-muted)" fontSize="10" fontWeight="600" fontFamily="system-ui" letterSpacing="0.06em">PROJECTION</text>
      <text x="20" y="52" fill="var(--text-muted)" fontSize="9" fontFamily="system-ui">Current: 2,100 kcal/day · 12 weeks</text>
      {/* Simple projection line */}
      <polyline points="20,160 60,148 100,136 140,122 180,108 220,96 240,90" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round"/>
      {/* Confidence band */}
      <polygon points="20,160 60,152 100,142 140,130 180,118 220,106 240,100 240,80 220,86 180,98 140,114 100,130 60,144 20,155" fill="var(--accent)" fillOpacity="0.08"/>
      <text x="240" y="88" fill="var(--accent)" fontSize="9" fontFamily="system-ui" textAnchor="end">−12 lbs</text>
      <text x="20" y="178" fill="var(--text-muted)" fontSize="9" fontFamily="system-ui">Now</text>
      <text x="220" y="178" fill="var(--text-muted)" fontSize="9" fontFamily="system-ui">12 weeks</text>
      <line x1="20" y1="165" x2="240" y2="165" stroke="var(--border)" strokeWidth="1"/>
    </svg>
  );
}

const visSvgStyle = { width: '100%', height: 'auto', display: 'block', borderRadius: 12, border: '1px solid var(--border)' };

// ── CSS ───────────────────────────────────────────────────────────────────────
const css = `
  .fm-feat-h1 { font-size: clamp(24px, 4vw, 36px) !important; }
  .fm-feat-row { width: 100%; border-top: 1px solid var(--border); }
  .fm-comp-grid {
    display: grid !important;
    grid-template-columns: 1fr 1fr !important;
    gap: 24px !important;
  }
  @media (max-width: 768px) {
    .fm-feat-visual { display: none !important; }
    .fm-comp-grid { grid-template-columns: 1fr !important; }
  }
`;

// ── STYLES ────────────────────────────────────────────────────────────────────
const pageStyle = { display: 'flex', flexDirection: 'column', gap: 0 };
const pageHeaderStyle = { paddingBottom: 40, borderBottom: '1px solid var(--border)', display: 'grid', gap: 12 };
const eyebrowStyle = { fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-muted)' };
const h1BaseStyle = { margin: 0, fontWeight: 'var(--font-weight-semibold)', letterSpacing: '-0.02em', color: 'var(--type-color-page-title)', lineHeight: 1.15 };
const subheadStyle = { margin: 0, fontSize: 16, color: 'var(--type-color-page-description)', lineHeight: 'var(--line-height-loose)', maxWidth: 600 };

const deepDivesStyle = { display: 'flex', flexDirection: 'column' };
const featRowStyle = { width: '100%' };
const featRowInnerStyle = {
  display: 'grid', gridTemplateColumns: '1fr 280px', gap: 48,
  alignItems: 'center', padding: '52px 0',
};
const featRowTextStyle = { display: 'grid', gap: 14 };
const featRowMetaStyle = { display: 'flex', alignItems: 'center', gap: 12 };
const featNumStyle = { fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', opacity: 0.4, letterSpacing: '0.05em' };
const featTagStyle = { fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 5, border: '1px solid var(--border)', color: 'var(--text-muted)', letterSpacing: '0.04em' };
const featEyebrowStyle = { fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-muted)', opacity: 0.8 };
const featH2Style = { margin: 0, fontSize: 'clamp(18px, 3vw, 24px)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--type-color-page-title)', lineHeight: 1.2, letterSpacing: '-0.015em' };
const featBodyStyle = { margin: 0, fontSize: 'var(--type-size-body)', color: 'var(--type-color-page-description)', lineHeight: 'var(--line-height-loose)' };
const featBulletsStyle = { margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 8 };
const featBulletItemStyle = { display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 'var(--type-size-body)', color: 'var(--type-color-card-body)', lineHeight: 'var(--line-height-relaxed)' };
const checkStyle = { color: 'var(--success)', fontWeight: 700, flexShrink: 0, fontSize: 13, marginTop: 1 };
const featVisualStyle = { width: 280 };

const comparisonStyle = { borderTop: '1px solid var(--border)', paddingTop: 52, paddingBottom: 52 };
const comparisonInnerStyle = { display: 'grid', gap: 36 };
const compHeaderStyle = { display: 'grid', gap: 8 };
const compTitleStyle = { margin: 0, fontSize: 'clamp(20px, 3vw, 28px)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--type-color-page-title)', letterSpacing: '-0.02em' };
const compSubStyle = { margin: 0, fontSize: 'var(--type-size-body)', color: 'var(--type-color-page-description)', lineHeight: 'var(--line-height-loose)' };
const compGridStyle = {};
const compColStyle = { display: 'grid', gap: 12, padding: '28px', border: '1px solid var(--border)', borderRadius: 12, alignContent: 'start' };
const compColHighStyle = { borderColor: 'var(--accent)', background: 'color-mix(in srgb, var(--accent) 3%, var(--surface))' };
const compColHeadStyle = { display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 4, flexWrap: 'wrap' };
const freeBadgeStyle = { fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', padding: '3px 9px', borderRadius: 5, border: '1px solid var(--border)' };
const premBadgeStyle = { fontSize: 12, fontWeight: 700, color: 'var(--text)', padding: '3px 9px', borderRadius: 5, border: '1px solid var(--accent)', background: 'color-mix(in srgb, var(--accent) 6%, transparent)' };
const compPriceStyle = { fontSize: 'var(--type-size-body)', color: 'var(--text-muted)', fontWeight: 600 };
const compFeatureRowStyle = { display: 'flex', gap: 10, alignItems: 'flex-start' };
const compFeatureTextStyle = { fontSize: 13, color: 'var(--type-color-card-body)', lineHeight: 1.5 };

const ctaPrimStyle = { padding: '12px 22px', borderRadius: 10, border: 'none', background: 'var(--button-bg)', color: 'var(--button-text)', fontSize: 14, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer' };
const ctaSecStyle = { padding: '11px 22px', borderRadius: 10, border: '1px solid var(--border-strong)', background: 'transparent', color: 'var(--text)', fontSize: 14, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer' };

const bottomCtaStyle = { borderTop: '1px solid var(--border)', paddingTop: 52, paddingBottom: 52 };
const bottomCtaInnerStyle = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' };
const bottomCtaHeadStyle = { margin: 0, fontSize: 'clamp(18px, 3vw, 22px)', fontWeight: 700, color: 'var(--type-color-page-title)', letterSpacing: '-0.02em' };
const bottomCtaSubStyle = { margin: '6px 0 0', fontSize: 'var(--type-size-body)', color: 'var(--type-color-page-description)' };
