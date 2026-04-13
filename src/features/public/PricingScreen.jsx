import { useEffect } from 'react';
import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';
import { getGrowthPageContent } from './publicContentRuntime';

export default function PricingScreen({ onNavigateToLogin = null, onNavigateToFeatures = null }) {
  const content = getGrowthPageContent('pricing');

  useEffect(() => {
    trackEvent(analyticsEvents.pricingViewed, { pathname: '/pricing' });
  }, []);

  if (!content) return null;

  function go(path, fn) {
    if (typeof fn === 'function') fn(path);
    else if (typeof window !== 'undefined') window.location.assign(path);
  }

  const { freePlan, premiumPlan, faq } = content;

  return (
    <div style={pageStyle}>
      <style>{css}</style>

      {/* PAGE HEADER */}
      <div style={pageHeaderStyle}>
        <div style={eyebrowStyle}>Pricing</div>
        <h1 className="fm-price-h1" style={h1BaseStyle}>{content.headline}</h1>
        <p style={subheadStyle}>{content.subhead}</p>
      </div>

      {/* PLAN CARDS */}
      <div className="fm-plan-grid" style={planGridStyle}>

        {/* FREE PLAN */}
        <div style={planCardStyle}>
          <div style={planBadgeRowStyle}>
            <span style={freeBadgeStyle}>{freePlan.badge}</span>
          </div>
          <div style={planPriceStyle}>{freePlan.price}</div>
          <div style={planCadenceStyle}>{freePlan.cadence}</div>
          <div style={planDividerStyle} />
          <div style={planHeadlineStyle}>{freePlan.headline}</div>
          <p style={planBodyStyle}>{freePlan.body}</p>
          <div style={featureListStyle}>
            {freePlan.features.map((f) => (
              <div key={f.text} style={featureRowStyle}>
                <span style={f.included ? checkStyle : crossStyle}>{f.included ? '✓' : '–'}</span>
                <span style={{ ...featureTextStyle, opacity: f.included ? 1 : 0.4 }}>{f.text}</span>
              </div>
            ))}
          </div>
          <button style={ctaSecStyle} onClick={() => go('/login', onNavigateToLogin)}>{freePlan.cta}</button>
          <p style={planNoteStyle}>{freePlan.note}</p>
        </div>

        {/* PREMIUM PLAN */}
        <div style={{ ...planCardStyle, ...planCardHighStyle }}>
          <div style={planBadgeRowStyle}>
            <span style={premBadgeStyle}>{premiumPlan.badge}</span>
            <span style={popularBadgeStyle}>Most value</span>
          </div>
          <div style={{ ...planPriceStyle, color: 'var(--type-color-page-title)' }}>
            {premiumPlan.price}
            <span style={perMonthStyle}>/mo</span>
          </div>
          <div style={planCadenceStyle}>{premiumPlan.cadence}</div>
          <div style={planDividerStyle} />
          <div style={planHeadlineStyle}>{premiumPlan.headline}</div>
          <p style={planBodyStyle}>{premiumPlan.body}</p>
          <div style={featureListStyle}>
            {premiumPlan.features.map((f) => (
              <div key={f.text} style={featureRowStyle}>
                <span style={{ ...checkStyle, color: 'var(--text)' }}>✓</span>
                <span style={featureTextStyle}>{f.text}</span>
              </div>
            ))}
          </div>
          <button style={ctaPrimStyle} onClick={() => go('/login', onNavigateToLogin)}>{premiumPlan.cta}</button>
          <p style={planNoteStyle}>{premiumPlan.note}</p>
        </div>
      </div>

      {/* FAQ */}
      <div style={faqSectionStyle}>
        <h2 style={faqTitleStyle}>Common questions</h2>
        <div className="fm-faq-grid" style={faqGridStyle}>
          {faq.map((item) => (
            <div key={item.q} style={faqItemStyle}>
              <div style={faqQStyle}>{item.q}</div>
              <p style={faqAStyle}>{item.a}</p>
            </div>
          ))}
        </div>
      </div>

      {/* BOTTOM CTA */}
      <div style={bottomCtaStyle} className="fm-pricing-cta">
        <div style={bottomCtaInnerStyle}>
          <div>
            <h2 style={bottomCtaHeadStyle}>Not sure yet? Start free.</h2>
            <p style={bottomCtaSubStyle}>The free plan is the full core workflow. No card, no pressure, no expiry.</p>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button style={ctaSecStyle} onClick={() => go('/features', onNavigateToFeatures)}>See all features</button>
            <button style={ctaPrimStyle} onClick={() => go('/login', onNavigateToLogin)}>Start tracking free</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── CSS ───────────────────────────────────────────────────────────────────────
const css = `
  .fm-price-h1 { font-size: clamp(24px, 4vw, 36px) !important; }
  .fm-plan-grid {
    display: grid !important;
    grid-template-columns: 1fr 1fr !important;
    gap: 24px !important;
  }
  .fm-faq-grid {
    display: grid !important;
    grid-template-columns: 1fr 1fr !important;
    gap: 24px 32px !important;
  }
  .fm-pricing-cta { background: color-mix(in srgb, var(--accent) 3%, var(--bg)); }
  @media (max-width: 640px) {
    .fm-plan-grid { grid-template-columns: 1fr !important; }
    .fm-faq-grid { grid-template-columns: 1fr !important; }
  }
`;

// ── STYLES ────────────────────────────────────────────────────────────────────
const pageStyle = { display: 'flex', flexDirection: 'column', gap: 0 };
const pageHeaderStyle = { paddingBottom: 40, borderBottom: '1px solid var(--border)', display: 'grid', gap: 12 };
const eyebrowStyle = { fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-muted)' };
const h1BaseStyle = { margin: 0, fontWeight: 'var(--font-weight-semibold)', letterSpacing: '-0.02em', color: 'var(--type-color-page-title)', lineHeight: 1.15 };
const subheadStyle = { margin: 0, fontSize: 16, color: 'var(--type-color-page-description)', lineHeight: 'var(--line-height-loose)', maxWidth: 580 };

const planGridStyle = { paddingTop: 40, paddingBottom: 0 };
const planCardStyle = { display: 'grid', gap: 14, padding: '32px', border: '1px solid var(--border)', borderRadius: 14, alignContent: 'start' };
const planCardHighStyle = { borderColor: 'var(--border-strong)', background: 'var(--surface)' };
const planBadgeRowStyle = { display: 'flex', alignItems: 'center', gap: 10 };
const freeBadgeStyle = { fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', padding: '3px 9px', borderRadius: 5, border: '1px solid var(--border)' };
const premBadgeStyle = { fontSize: 12, fontWeight: 700, color: 'var(--text)', padding: '3px 9px', borderRadius: 5, border: '1px solid var(--border-strong)' };
const popularBadgeStyle = { fontSize: 11, fontWeight: 600, color: 'var(--success)', padding: '2px 8px', borderRadius: 4, background: 'var(--success-soft)', border: '1px solid var(--success-border)' };
const planPriceStyle = { fontSize: 'clamp(28px, 5vw, 40px)', fontWeight: 700, color: 'var(--type-color-page-title)', letterSpacing: '-0.03em', lineHeight: 1 };
const perMonthStyle = { fontSize: 16, fontWeight: 400, opacity: 0.6, letterSpacing: 0 };
const planCadenceStyle = { fontSize: 12, color: 'var(--text-muted)', marginTop: -6 };
const planDividerStyle = { height: 1, background: 'var(--border)' };
const planHeadlineStyle = { fontSize: 15, fontWeight: 600, color: 'var(--type-color-card-title)', lineHeight: 1.3 };
const planBodyStyle = { margin: 0, fontSize: 13, color: 'var(--type-color-card-body)', lineHeight: 'var(--line-height-loose)' };
const featureListStyle = { display: 'grid', gap: 9 };
const featureRowStyle = { display: 'flex', gap: 10, alignItems: 'flex-start' };
const featureTextStyle = { fontSize: 13, color: 'var(--type-color-card-body)', lineHeight: 1.5 };
const checkStyle = { color: 'var(--success)', fontWeight: 700, flexShrink: 0, fontSize: 13, marginTop: 1 };
const crossStyle = { color: 'var(--text-muted)', fontWeight: 400, flexShrink: 0, fontSize: 13, marginTop: 1, opacity: 0.4 };
const ctaPrimStyle = { width: '100%', padding: '13px', borderRadius: 10, border: 'none', background: 'var(--button-bg)', color: 'var(--button-text)', fontSize: 14, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer' };
const ctaSecStyle = { padding: '11px 22px', borderRadius: 10, border: '1px solid var(--border-strong)', background: 'transparent', color: 'var(--text)', fontSize: 14, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer' };
const planNoteStyle = { margin: 0, fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', opacity: 0.7 };

const faqSectionStyle = { borderTop: '1px solid var(--border)', paddingTop: 48, paddingBottom: 48, display: 'grid', gap: 28 };
const faqTitleStyle = { margin: 0, fontSize: 'clamp(18px, 3vw, 24px)', fontWeight: 700, color: 'var(--type-color-page-title)', letterSpacing: '-0.02em' };
const faqGridStyle = {};
const faqItemStyle = { display: 'grid', gap: 8 };
const faqQStyle = { fontSize: 14, fontWeight: 600, color: 'var(--type-color-card-title)', lineHeight: 1.4 };
const faqAStyle = { margin: 0, fontSize: 13, color: 'var(--type-color-card-body)', lineHeight: 'var(--line-height-loose)' };

const bottomCtaStyle = { borderTop: '1px solid var(--border)', padding: '52px 0' };
const bottomCtaInnerStyle = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' };
const bottomCtaHeadStyle = { margin: 0, fontSize: 'clamp(18px, 3vw, 22px)', fontWeight: 700, color: 'var(--type-color-page-title)', letterSpacing: '-0.02em' };
const bottomCtaSubStyle = { margin: '6px 0 0', fontSize: 'var(--type-size-body)', color: 'var(--type-color-page-description)' };
