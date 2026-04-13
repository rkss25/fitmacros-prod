import { useEffect } from 'react';
import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';
import { getGrowthPageContent } from './publicContentRuntime';
import PublicPageHeader from './components/layout/PublicPageHeader';
import PublicSection from './components/layout/PublicSection';
import PublicSectionIntro from './components/layout/PublicSectionIntro';
import PublicCtaBand from './components/layout/PublicCtaBand';

export default function PricingScreen({ onNavigateToLogin = null, onNavigateToFeatures = null }) {
  const content = getGrowthPageContent('pricing');

  useEffect(() => {
    trackEvent(analyticsEvents.pricingViewed, { pathname: '/pricing' });
  }, []);

  function go(path, handler) {
    if (typeof handler === 'function') handler(path);
    else if (typeof window !== 'undefined') window.location.assign(path);
  }

  if (!content) return null;

  const normalizeFeatures = (plan) => (plan.features || plan.bullets || []).map((item) => typeof item === 'string' ? { text: item, included: true } : item);

  return (
    <div>
      <style>{css}</style>
      <PublicPageHeader eyebrow="Pricing" title={content.headline} description={content.subhead} />

      <PublicSection divider>
        <div className="fm-pricing-grid" style={plansGridStyle}>
          {[content.freePlan, content.premiumPlan].map((plan, index) => {
            const isPremium = index === 1;
            const features = normalizeFeatures(plan);
            return (
              <article key={plan.badge || plan.headline} style={{ ...planCardStyle, ...(isPremium ? planCardPremiumStyle : {}) }}>
                <div style={{ display: 'grid', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <span style={badgeStyle}>{plan.badge}</span>
                    {isPremium ? <span style={secondaryBadgeStyle}>Most value</span> : null}
                  </div>
                  <div style={priceStyle}>{plan.price}{isPremium ? <span style={priceSuffixStyle}>/mo</span> : null}</div>
                  <div style={cadenceStyle}>{plan.cadence}</div>
                </div>
                <div style={{ display: 'grid', gap: 10 }}>
                  <h2 style={titleStyle}>{plan.headline}</h2>
                  <p style={bodyStyle}>{plan.body}</p>
                </div>
                <ul style={listStyle}>
                  {features.map((feature) => (
                    <li key={feature.text} style={{ ...listItemStyle, opacity: feature.included === false ? 0.45 : 1 }}>
                      <span style={feature.included === false ? crossStyle : checkStyle}>{feature.included === false ? '–' : '✓'}</span>
                      <span>{feature.text}</span>
                    </li>
                  ))}
                </ul>
                <p style={noteStyle}>{plan.note}</p>
              </article>
            );
          })}
        </div>
      </PublicSection>

      <PublicSection divider tone="soft" density="tight">
        <PublicSectionIntro eyebrow="FAQ" title="Common questions" description="Pricing gets noisy when every surface tries to sell the same decision twice. Keep the plan comparison clean, then answer the obvious follow-up questions once." />
        <div style={{ height: 28 }} />
        <div className="fm-pricing-grid" style={faqGridStyle}>
          {content.faq.map((item) => (
            <article key={item.q} style={faqCardStyle}>
              <h3 style={faqTitleStyle}>{item.q}</h3>
              <p style={bodyStyle}>{item.a}</p>
            </article>
          ))}
        </div>
      </PublicSection>

      <PublicCtaBand
        title="Start with the real free product"
        description="The free plan should stand on its own. Premium should feel like added depth, not access to the basics."
        primaryLabel="Start tracking free"
        onPrimary={() => go('/login', onNavigateToLogin)}
        secondaryLabel="See features"
        onSecondary={() => go('/features', onNavigateToFeatures)}
      />
    </div>
  );
}

const css = `
  @media (max-width: 900px) {
    .fm-pricing-grid { grid-template-columns: 1fr !important; }
  }
`;

const plansGridStyle = { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 18 };
const planCardStyle = { display: 'grid', gap: 22, padding: '28px 30px', border: '1px solid var(--border)', borderRadius: 16, background: 'var(--surface)', alignContent: 'start' };
const planCardPremiumStyle = { borderColor: 'var(--border-strong)' };
const badgeStyle = { width: 'fit-content', padding: '5px 10px', borderRadius: 999, border: '1px solid var(--border)', fontSize: 12, fontWeight: 700, color: 'var(--text)' };
const secondaryBadgeStyle = { width: 'fit-content', padding: '5px 10px', borderRadius: 999, border: '1px solid var(--success-border)', background: 'var(--success-soft)', fontSize: 12, fontWeight: 700, color: 'var(--success)' };
const priceStyle = { fontSize: 'clamp(40px, 5vw, 56px)', lineHeight: 1, letterSpacing: '-0.05em', color: 'var(--type-color-page-title)', fontWeight: 700 };
const priceSuffixStyle = { fontSize: 20, letterSpacing: 0, opacity: 0.6, fontWeight: 500 };
const cadenceStyle = { fontSize: 13, color: 'var(--text-muted)' };
const titleStyle = { margin: 0, fontSize: 'clamp(20px, 2.5vw, 24px)', lineHeight: 1.2, letterSpacing: '-0.02em', color: 'var(--type-color-card-title)', fontWeight: 700 };
const bodyStyle = { margin: 0, fontSize: 15, lineHeight: 1.75, color: 'var(--type-color-card-body)' };
const listStyle = { margin: 0, paddingLeft: 0, listStyle: 'none', display: 'grid', gap: 10 };
const listItemStyle = { display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.65, color: 'var(--type-color-card-body)' };
const checkStyle = { color: 'var(--success)', fontWeight: 700, marginTop: 1 };
const crossStyle = { color: 'var(--text-muted)', marginTop: 1 };
const noteStyle = { margin: 0, fontSize: 13, lineHeight: 1.6, color: 'var(--text-muted)' };
const faqGridStyle = { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 18 };
const faqCardStyle = { display: 'grid', gap: 10, padding: '22px 24px', border: '1px solid var(--border)', borderRadius: 14, background: 'var(--surface)' };
const faqTitleStyle = { margin: 0, fontSize: 18, lineHeight: 1.3, color: 'var(--type-color-card-title)', fontWeight: 700, letterSpacing: '-0.02em' };
