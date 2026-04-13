import { useEffect } from 'react';
import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';
import { getGrowthPageContent } from './publicContentRuntime';
import PublicGrid from './components/layout/PublicGrid';
import PublicCard from './components/layout/PublicCard';

export default function LandingScreen({
  onNavigateToLogin = null,
  onNavigateToFeatures = null,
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
      <style>{pageCSS}</style>

      {/* ── HERO ── */}
      <section style={heroSectionStyle}>
        <div className="fm-hero-inner" style={heroInnerStyle}>
          <div style={heroContentStyle} className="fm-hero-content">
            <div style={heroTagStyle}>
              <span style={heroDotStyle} />
              {content.heroTag}
            </div>
            <h1 className="fm-hero-h1" style={heroH1BaseStyle}>
              {content.heroHeadline}
            </h1>
            <p className="fm-hero-sub" style={heroSubBaseStyle}>
              {content.heroSub}
            </p>
            <div className="fm-hero-ctas" style={heroCtaRowStyle}>
              <button style={ctaPrimaryStyle} onClick={goToLogin}>Start tracking free</button>
              <button style={ctaSecondaryStyle} onClick={goToFeatures}>See what's inside</button>
            </div>
            <p style={heroNoteStyle}>
              Free plan available &nbsp;·&nbsp; No credit card &nbsp;·&nbsp; Web now, mobile soon
            </p>
          </div>
          <div className="fm-hero-visual" style={heroVisualStyle}>
            <MockupDashboard />
          </div>
        </div>
      </section>

      {/* ── VALUE STRIP — borderTop separates from hero, no borderBottom ── */}
      <section style={sectionStyle}>
        <div style={innerStyle}>
          <PublicGrid cols={3} divided>
            {content.valueStrip.map((item) => (
              <PublicCard key={item.eyebrow} variant="value" eyebrow={item.eyebrow} title={item.title} body={item.body} />
            ))}
          </PublicGrid>
        </div>
      </section>

      {/* ── PHILOSOPHY — no double border: section has borderTop only, card has own border ── */}
      <section style={sectionStyle}>
        <div style={{ ...innerStyle, padding: '40px max(20px, env(safe-area-inset-right, 20px))' }}>
          <div className="fm-phil-wrap" style={philWrapStyle}>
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
        </div>
      </section>

      {/* ── FEATURE GRID ── */}
      <section style={sectionStyle}>
        <div style={innerStyle}>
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
      </section>

      {/* ── BOTTOM CTA ── */}
      <section style={bottomCtaSection} className="fm-bottom-cta">
        <div style={bottomCtaInner}>
          <div style={bottomCtaText}>
            <h2 style={bottomCtaHead}>Ready to track smarter?</h2>
            <p style={bottomCtaSub}>Start free. No credit card, no commitment. Upgrade when it makes sense.</p>
          </div>
          <button style={ctaPrimaryStyle} onClick={goToLogin}>Start tracking free</button>
        </div>
      </section>
    </div>
  );
}

// ── MOCKUP ─────────────────────────────────────────────────────────────────────
function MockupDashboard() {
  return (
    <div style={mockupWrapStyle}>
      <svg viewBox="0 0 320 580" style={{ width: '100%', height: 'auto', display: 'block' }} aria-hidden="true">
        <rect x="2" y="2" width="316" height="576" rx="36" fill="var(--surface-strong)" stroke="var(--border-strong)" strokeWidth="1.5"/>
        <rect x="2" y="2" width="316" height="48" rx="36" fill="var(--surface-strong)"/>
        <rect x="2" y="30" width="316" height="20" fill="var(--surface-strong)"/>
        <rect x="110" y="10" width="100" height="22" rx="11" fill="var(--surface-alt)"/>
        <rect x="20" y="56" width="280" height="36" rx="8" fill="var(--surface-elevated)"/>
        <text x="36" y="79" fill="var(--text)" fontSize="12" fontWeight="600" fontFamily="system-ui,sans-serif">Today</text>
        <text x="240" y="79" fill="var(--text-muted)" fontSize="11" fontFamily="system-ui,sans-serif">Mon, Apr 14</text>
        <rect x="20" y="100" width="280" height="120" rx="12" fill="var(--surface)"/>
        <circle cx="100" cy="160" r="40" fill="none" stroke="var(--surface-alt)" strokeWidth="10"/>
        <circle cx="100" cy="160" r="40" fill="none" stroke="var(--accent)" strokeWidth="10" strokeDasharray="175 251" strokeDashoffset="63" strokeLinecap="round"/>
        <text x="100" y="155" textAnchor="middle" fill="var(--text)" fontSize="14" fontWeight="700" fontFamily="system-ui,sans-serif">1,847</text>
        <text x="100" y="170" textAnchor="middle" fill="var(--text-muted)" fontSize="9" fontFamily="system-ui,sans-serif">of 2,200 kcal</text>
        <text x="165" y="122" fill="var(--text-muted)" fontSize="9" fontFamily="system-ui,sans-serif">PROTEIN</text>
        <rect x="165" y="128" width="120" height="6" rx="3" fill="var(--surface-alt)"/>
        <rect x="165" y="128" width="86" height="6" rx="3" fill="#60a5fa"/>
        <text x="165" y="151" fill="var(--text-muted)" fontSize="9" fontFamily="system-ui,sans-serif">CARBS</text>
        <rect x="165" y="157" width="120" height="6" rx="3" fill="var(--surface-alt)"/>
        <rect x="165" y="157" width="68" height="6" rx="3" fill="#58b368"/>
        <text x="165" y="180" fill="var(--text-muted)" fontSize="9" fontFamily="system-ui,sans-serif">FAT</text>
        <rect x="165" y="186" width="120" height="6" rx="3" fill="var(--surface-alt)"/>
        <rect x="165" y="186" width="52" height="6" rx="3" fill="#f5c542"/>
        {[{y:232,icon:'☀',label:'Breakfast',cal:'486 kcal',sub:'Oats, eggs, protein shake'},{y:282,icon:'🌤',label:'Lunch',cal:'612 kcal',sub:'Chicken rice bowl, salad'},{y:332,icon:'🌙',label:'Dinner',cal:'749 kcal',sub:'Salmon, sweet potato'}].map((m) => (
          <g key={m.y}>
            <rect x="20" y={m.y} width="280" height="42" rx="10" fill="var(--surface)"/>
            <text x="36" y={m.y+16} fill="var(--text-muted)" fontSize="14" fontFamily="system-ui,sans-serif">{m.icon}</text>
            <text x="56" y={m.y+16} fill="var(--text)" fontSize="11" fontWeight="600" fontFamily="system-ui,sans-serif">{m.label}</text>
            <text x="56" y={m.y+30} fill="var(--text-muted)" fontSize="9" fontFamily="system-ui,sans-serif">{m.sub}</text>
            <text x="252" y={m.y+24} textAnchor="end" fill="var(--text-muted)" fontSize="10" fontFamily="system-ui,sans-serif">{m.cal}</text>
            <text x="282" y={m.y+17} fill="var(--text-muted)" fontSize="18" fontFamily="system-ui,sans-serif">+</text>
          </g>
        ))}
        <rect x="20" y="388" width="280" height="80" rx="12" fill="var(--surface)"/>
        <text x="36" y="408" fill="var(--text-muted)" fontSize="9" fontFamily="system-ui,sans-serif" fontWeight="600">WEEKLY CONSISTENCY</text>
        {[28,36,32,42,46,44,20].map((h, i) => (
          <rect key={i} x={44+i*32} y={452-h} width="20" height={h} rx="4" fill={i===5 ? 'var(--accent)' : 'var(--surface-alt)'}/>
        ))}
        {['M','T','W','T','F','S','S'].map((d,i) => (
          <text key={i} x={44+i*32} y="466" fill={i===5 ? 'var(--accent)' : 'var(--text-muted)'} fontSize="8" fontFamily="system-ui,sans-serif">{d}</text>
        ))}
        <rect x="2" y="496" width="316" height="82" fill="var(--surface-strong)"/>
        <rect x="2" y="494" width="316" height="2" fill="var(--border)"/>
        <rect x="120" y="556" width="80" height="4" rx="2" fill="var(--border-strong)"/>
        {[{x:56,l:'Today',a:true},{x:112,l:'History',a:false},{x:168,l:'Log',a:false},{x:224,l:'Insights',a:false},{x:280,l:'More',a:false}].map((n) => (
          <g key={n.x}>
            <circle cx={n.x} cy="516" r="6" fill={n.a ? 'var(--accent)' : 'var(--surface-alt)'}/>
            <text x={n.x} y="534" textAnchor="middle" fill={n.a ? 'var(--text)' : 'var(--text-muted)'} fontSize="8" fontFamily="system-ui,sans-serif">{n.l}</text>
          </g>
        ))}
      </svg>
      <div style={mockupBadgeStyle}>
        <span style={{ width:7, height:7, borderRadius:'50%', background:'#22c55e', flexShrink:0, display:'inline-block' }} />
        <span>91% adherence this week</span>
      </div>
    </div>
  );
}

// ── STYLES ────────────────────────────────────────────────────────────────────
const pageCSS = `
  .fm-hero-h1 { font-size: clamp(30px, 5vw, 52px) !important; }
  .fm-hero-sub { font-size: 17px !important; }
  .fm-hero-inner {
    display: grid;
    grid-template-columns: 1fr 300px;
    gap: 56px;
    align-items: center;
    max-width: var(--public-content-max-width);
    margin: 0 auto;
    width: 100%;
    padding: 80px max(20px, env(safe-area-inset-right, 20px)) 72px max(20px, env(safe-area-inset-left, 20px));
    box-sizing: border-box;
  }
  .fm-phil-wrap {
    display: grid;
    grid-template-columns: 1fr 1fr;
    border: 1px solid var(--border);
    border-radius: 12px;
    overflow: hidden;
  }
  .fm-phil-col:first-child { border-right: 1px solid var(--border); }
  .fm-bottom-cta { background: color-mix(in srgb, var(--accent) 3%, var(--bg)); }
  @media (max-width: 900px) {
    .fm-hero-inner { grid-template-columns: 1fr !important; padding-bottom: 52px !important; }
    .fm-hero-visual { display: none !important; }
    .fm-hero-content { text-align: center !important; align-items: center !important; max-width: 100% !important; }
    .fm-hero-ctas { justify-content: center !important; }
  }
  @media (max-width: 768px) {
    .fm-hero-h1 { font-size: clamp(26px, 7vw, 34px) !important; }
    .fm-hero-sub { font-size: 15px !important; }
    .fm-hero-ctas { flex-direction: column !important; align-items: stretch !important; }
    .fm-phil-wrap { grid-template-columns: 1fr !important; border-radius: 0 !important; border-left: none !important; border-right: none !important; }
    .fm-phil-col:first-child { border-right: none !important; border-bottom: 1px solid var(--border) !important; }
  }
  @media (max-width: 480px) {
    .fm-hero-h1 { font-size: clamp(24px, 8vw, 28px) !important; }
  }
`;

const pageStyle = { display: 'flex', flexDirection: 'column', width: '100%' };

const innerStyle = {
  maxWidth: 'var(--public-content-max-width)', margin: '0 auto', width: '100%',
  padding: '0 max(20px, env(safe-area-inset-right, 20px)) 0 max(20px, env(safe-area-inset-left, 20px))',
  boxSizing: 'border-box',
};

// Section separator uses borderTop only — prevents double-border when section content has its own border
const sectionStyle = { width: '100%', borderTop: '1px solid var(--border)' };
const heroSectionStyle = { width: '100%', borderBottom: '1px solid var(--border)' };

const heroInnerStyle = {}; // controlled entirely by .fm-hero-inner CSS class
const heroContentStyle = { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 0 };
const heroVisualStyle = { display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative' };

const heroTagStyle = {
  display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 11, fontWeight: 600,
  letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-muted)',
  padding: '5px 12px', borderRadius: 999, border: '1px solid var(--border-strong)', marginBottom: 22,
};
const heroDotStyle = { width: 7, height: 7, borderRadius: '50%', background: '#22c55e', flexShrink: 0 };
const heroH1BaseStyle = { margin: 0, fontWeight: 'var(--font-weight-semibold)', lineHeight: 1.1, letterSpacing: '-0.03em', color: 'var(--type-color-page-title)', marginBottom: 18 };
const heroSubBaseStyle = { margin: 0, lineHeight: 'var(--line-height-loose)', color: 'var(--type-color-page-description)', marginBottom: 32 };
const heroCtaRowStyle = { display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 18 };
const heroNoteStyle = { margin: 0, fontSize: 12, color: 'var(--text-muted)', opacity: 0.75 };

const ctaPrimaryStyle = {
  padding: '13px 26px', borderRadius: 10, border: 'none', background: 'var(--button-bg)',
  color: 'var(--button-text)', fontSize: 15, fontWeight: 'var(--font-weight-semibold)',
  fontFamily: 'inherit', cursor: 'pointer',
};
const ctaSecondaryStyle = {
  padding: '12px 26px', borderRadius: 10, border: '1px solid var(--border-strong)',
  background: 'transparent', color: 'var(--text)', fontSize: 15,
  fontWeight: 'var(--font-weight-medium)', fontFamily: 'inherit', cursor: 'pointer',
};

const mockupWrapStyle = { position: 'relative', width: 300, filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.16))' };
const mockupBadgeStyle = {
  position: 'absolute', bottom: 80, right: -24,
  background: 'var(--surface-strong)', border: '1px solid var(--border)', borderRadius: 999,
  padding: '7px 13px', display: 'flex', alignItems: 'center', gap: 8,
  boxShadow: '0 4px 14px rgba(0,0,0,0.12)', color: 'var(--text)', whiteSpace: 'nowrap',
  fontSize: 11, fontWeight: 600,
};

const philWrapStyle = { display: 'grid' };
const philColStyle = { padding: '44px 36px', display: 'grid', gap: 12, alignContent: 'start' };
const secEyebrowStyle = { fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-muted)', opacity: 0.8 };
const secTitleStyle = { fontSize: 'var(--type-size-title-lg)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--type-color-page-title)', lineHeight: 'var(--line-height-snug)', letterSpacing: '-0.015em' };
const secBodyStyle = { margin: 0, fontSize: 'var(--type-size-body)', color: 'var(--type-color-page-description)', lineHeight: 'var(--line-height-loose)' };
const pillListStyle = { margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 10, marginTop: 4 };
const pillRowStyle = { display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 'var(--type-size-body)', color: 'var(--type-color-card-body)', lineHeight: 'var(--line-height-relaxed)' };
const pillDotStyle = { width: 5, height: 5, borderRadius: '50%', background: 'var(--text-muted)', opacity: 0.45, flexShrink: 0, marginTop: 8 };

const featCardStyle = { padding: '32px 28px', display: 'grid', gap: 10, alignContent: 'start' };
const featNumStyle = { fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', opacity: 0.4, letterSpacing: '0.05em' };
const featTitleStyle = { fontSize: 'var(--type-size-body-strong)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--type-color-card-title)', lineHeight: 'var(--line-height-snug)' };
const featBodyStyle = { margin: 0, fontSize: 'var(--type-size-body)', color: 'var(--type-color-card-body)', lineHeight: 'var(--line-height-loose)' };

const bottomCtaSection = { width: '100%', borderTop: '1px solid var(--border)' };
const bottomCtaInner = {
  maxWidth: 'var(--public-content-max-width)', margin: '0 auto',
  padding: '64px max(20px, env(safe-area-inset-right, 20px))',
  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  gap: 32, flexWrap: 'wrap', boxSizing: 'border-box',
};
const bottomCtaText = { display: 'grid', gap: 8, maxWidth: 440 };
const bottomCtaHead = { margin: 0, fontSize: 'clamp(20px, 3vw, 26px)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--type-color-page-title)', letterSpacing: '-0.02em' };
const bottomCtaSub = { margin: 0, fontSize: 'var(--type-size-body)', color: 'var(--type-color-page-description)', lineHeight: 'var(--line-height-loose)' };
