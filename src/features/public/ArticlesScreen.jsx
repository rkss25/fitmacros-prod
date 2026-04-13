import { useEffect } from 'react';
import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';

const COMING_SOON_ARTICLES = [
  {
    category: 'Nutrition fundamentals',
    title: 'How to calculate your TDEE (and why most calculators get it wrong)',
    description: 'Total daily energy expenditure is the foundation of any macro plan. We break down the real math and where common estimations fall short.',
    readTime: '8 min',
  },
  {
    category: 'Protein targets',
    title: 'How much protein do you actually need per day?',
    description: 'The research on protein requirements is clearer than most people think. Here\'s what the evidence says for people tracking macros seriously.',
    readTime: '6 min',
  },
  {
    category: 'Planning phases',
    title: 'Cutting vs bulking vs maintenance — how to choose and how long to stay',
    description: 'Phase selection depends on more than just your goal weight. We cover the tradeoffs, the typical timelines, and the signs it\'s time to switch.',
    readTime: '10 min',
  },
  {
    category: 'Adherence',
    title: 'Why most macro trackers quit in week three — and how to not be one of them',
    description: 'The habits that make tracking sustainable are different from the ones that make it accurate. Both matter. Here\'s how to build both.',
    readTime: '7 min',
  },
  {
    category: 'Meal prep',
    title: 'Meal prep for macro tracking: the approach that actually saves time',
    description: 'Meal prep works best when it\'s built around repeat meals, not elaborate new recipes every week. Here\'s the simpler version.',
    readTime: '5 min',
  },
  {
    category: 'Adjustments',
    title: 'When to adjust your targets — and when to stay the course',
    description: 'Knowing when a plateau is real versus noise is one of the most useful skills in long-term tracking. We walk through the signals that matter.',
    readTime: '9 min',
  },
];

export default function ArticlesScreen() {
  useEffect(() => {
    trackEvent(analyticsEvents.publicCtaClicked, { page: 'articles', pathname: '/articles' });
  }, []);

  return (
    <div style={pageStyle}>
      <style>{css}</style>

      {/* HEADER */}
      <div style={pageHeaderStyle}>
        <div style={eyebrowStyle}>Articles</div>
        <h1 className="fm-art-h1" style={h1Style}>
          Practical guides for serious macro trackers
        </h1>
        <p style={subStyle}>
          No filler, no clickbait. Articles on nutrition fundamentals, protein targets, phase planning, adherence, and making macro tracking actually work long-term.
        </p>
        <div style={comingSoonBannerStyle}>
          <span style={comingSoonDotStyle} />
          <span>Articles are in production — first batch coming soon. Subscribe below to be notified.</span>
        </div>
      </div>

      {/* ARTICLE PREVIEWS */}
      <div className="fm-articles-grid" style={articlesGridStyle}>
        {COMING_SOON_ARTICLES.map((a) => (
          <div key={a.title} style={articleCardStyle}>
            <div style={articleMetaStyle}>
              <span style={categoryStyle}>{a.category}</span>
              <span style={readTimeStyle}>{a.readTime} read</span>
            </div>
            <h3 style={articleTitleStyle}>{a.title}</h3>
            <p style={articleDescStyle}>{a.description}</p>
            <div style={comingLabelStyle}>Coming soon</div>
          </div>
        ))}
      </div>

      {/* NOTIFY CTA */}
      <div style={notifyStyle} className="fm-notify-section">
        <div style={notifyInnerStyle}>
          <div style={notifyTextStyle}>
            <h2 style={notifyHeadStyle}>Get notified when articles go live</h2>
            <p style={notifySubStyle}>No marketing. Just a heads-up when new content is published.</p>
          </div>
          <div style={notifyFormStyle}>
            <input style={emailInputStyle} type="email" placeholder="your@email.com" />
            <button style={notifyBtnStyle}>Notify me</button>
          </div>
        </div>
      </div>
    </div>
  );
}

const css = `
  .fm-art-h1 { font-size: clamp(24px, 4vw, 34px) !important; }
  .fm-articles-grid {
    display: grid !important;
    grid-template-columns: repeat(3, 1fr) !important;
    gap: 1px !important;
    background: var(--border) !important;
    border: 1px solid var(--border) !important;
    border-radius: 12px !important;
    overflow: hidden !important;
  }
  .fm-notify-section { background: color-mix(in srgb, var(--accent) 3%, var(--bg)); }
  @media (max-width: 768px) {
    .fm-articles-grid { grid-template-columns: 1fr !important; }
  }
  @media (max-width: 960px) and (min-width: 769px) {
    .fm-articles-grid { grid-template-columns: repeat(2, 1fr) !important; }
  }
`;

const pageStyle = { display: 'flex', flexDirection: 'column', gap: 0 };
const pageHeaderStyle = { paddingBottom: 40, borderBottom: '1px solid var(--border)', display: 'grid', gap: 14 };
const eyebrowStyle = { fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-muted)' };
const h1Style = { margin: 0, fontWeight: 'var(--font-weight-semibold)', letterSpacing: '-0.02em', color: 'var(--type-color-page-title)', lineHeight: 1.15 };
const subStyle = { margin: 0, fontSize: 16, color: 'var(--type-color-page-description)', lineHeight: 'var(--line-height-loose)', maxWidth: 560 };
const comingSoonBannerStyle = { display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-muted)', padding: '8px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', width: 'fit-content' };
const comingSoonDotStyle = { width: 7, height: 7, borderRadius: '50%', background: '#f59e0b', flexShrink: 0 };

const articlesGridStyle = { marginTop: 40 };
const articleCardStyle = { background: 'var(--bg)', padding: '28px 24px', display: 'grid', gap: 10, alignContent: 'start' };
const articleMetaStyle = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 };
const categoryStyle = { fontSize: 11, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--text-muted)', opacity: 0.8 };
const readTimeStyle = { fontSize: 11, color: 'var(--text-muted)', opacity: 0.6 };
const articleTitleStyle = { margin: 0, fontSize: 15, fontWeight: 600, color: 'var(--type-color-card-title)', lineHeight: 1.35, letterSpacing: '-0.01em' };
const articleDescStyle = { margin: 0, fontSize: 13, color: 'var(--type-color-card-body)', lineHeight: 'var(--line-height-loose)' };
const comingLabelStyle = { fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', opacity: 0.5, letterSpacing: '0.04em', textTransform: 'uppercase', marginTop: 4 };

const notifyStyle = { borderTop: '1px solid var(--border)', padding: '52px 0' };
const notifyInnerStyle = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 28, flexWrap: 'wrap' };
const notifyTextStyle = { display: 'grid', gap: 6, maxWidth: 400 };
const notifyHeadStyle = { margin: 0, fontSize: 'clamp(18px, 3vw, 22px)', fontWeight: 700, color: 'var(--type-color-page-title)', letterSpacing: '-0.02em' };
const notifySubStyle = { margin: 0, fontSize: 14, color: 'var(--type-color-page-description)' };
const notifyFormStyle = { display: 'flex', gap: 10, flexWrap: 'wrap' };
const emailInputStyle = { padding: '11px 14px', borderRadius: 10, border: '1px solid var(--border-strong)', background: 'var(--surface)', color: 'var(--text)', fontSize: 14, fontFamily: 'inherit', minWidth: 220 };
const notifyBtnStyle = { padding: '11px 20px', borderRadius: 10, border: 'none', background: 'var(--button-bg)', color: 'var(--button-text)', fontSize: 14, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer', whiteSpace: 'nowrap' };
