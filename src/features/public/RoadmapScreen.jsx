import { useEffect } from 'react';
import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';

const SHIPPED = [
  { title: 'Daily macro dashboard', desc: 'Calories, protein, carbs, and fat with per-meal breakdown and daily target tracking.' },
  { title: 'Meal templates and quick-add', desc: 'Save any food combination and log it in one tap. Templates persist across days.' },
  { title: 'History and consistency view', desc: 'Day-by-day history with macro breakdown and consistency scoring over time.' },
  { title: 'Projection simulator', desc: 'Model cuts, bulks, and maintenance phases with realistic adherence-based output.' },
  { title: 'Smart insights', desc: 'Recurring pattern detection, macro drift analysis, and day-of-week tendency visibility.' },
  { title: 'Google sign-in', desc: 'Simple, secure account access tied to your Google account with no separate password.' },
  { title: 'Public site and support center', desc: 'Full public site with FAQ, Troubleshooting, Status, Contact, and Feedback.' },
];

const IN_PROGRESS = [
  { title: 'iOS app', desc: 'Native iPhone app with the full fitmacros workflow. Currently in development.', tag: 'In development' },
  { title: 'Android app', desc: 'Android version in parallel development with iOS.', tag: 'In development' },
  { title: 'Articles and nutrition guides', desc: 'Practical guides on TDEE, protein targets, phase planning, and adherence.', tag: 'In production' },
  { title: 'Auto-log improvements', desc: 'Smarter auto-log detection and more reliable recurring meal recognition.', tag: 'In progress' },
];

const PLANNED = [
  { title: 'AI food logging', desc: 'Log meals from photos or natural language descriptions. Planned for a future Premium release.' },
  { title: 'Apple Health and Fitbit integration', desc: 'Sync step counts and activity data to automatically adjust daily calorie targets.' },
  { title: 'Barcode scanning', desc: 'Scan packaged food barcodes to populate macro data directly.' },
  { title: 'Expanded food database', desc: 'Broader database coverage for common foods, branded items, and international options.' },
  { title: 'Progress photos', desc: 'Optional private photo timeline alongside your macro history.' },
  { title: 'Export and data portability', desc: 'Download your full logging history as CSV for use outside fitmacros.' },
];

const NOT_PLANNED = [
  { title: 'Social features and community feeds', desc: 'fitmacros is a personal tracking tool. There are no plans to add social sharing, leaderboards, or community content.' },
  { title: 'Recipe database and meal planning content', desc: 'Not a content platform. Templates exist for your own meals, not a recipe library.' },
  { title: 'AI coaching and automated advice', desc: 'The product surfaces your data clearly. It does not replace a coach or nutritionist.' },
  { title: 'In-app ads (ever)', desc: 'Premium is subscription-only. Free users see no ads.' },
];

export default function RoadmapScreen() {
  useEffect(() => {
    trackEvent(analyticsEvents.publicCtaClicked, { page: 'roadmap', pathname: '/roadmap' });
  }, []);

  return (
    <div style={pageStyle}>
      <style>{css}</style>

      {/* HEADER */}
      <div style={pageHeaderStyle}>
        <div style={eyebrowStyle}>Roadmap</div>
        <h1 className="fm-road-h1" style={h1Style}>What fitmacros is building</h1>
        <p style={subStyle}>
          This is an honest view of what has shipped, what is in active development, and what is planned for future releases. No fake velocity, no vaporware.
        </p>
      </div>

      {/* SHIPPED */}
      <RoadmapSection
        status="shipped"
        label="Shipped"
        dot="#22c55e"
        description="Features that are live and available now."
        items={SHIPPED}
      />

      {/* IN PROGRESS */}
      <RoadmapSection
        status="active"
        label="In development"
        dot="#f59e0b"
        description="Currently being built. No release dates until things are ready."
        items={IN_PROGRESS}
        showTag
      />

      {/* PLANNED */}
      <RoadmapSection
        status="planned"
        label="Planned"
        dot="var(--text-muted)"
        description="On the roadmap but not yet in active development. Order is not a commitment to timing."
        items={PLANNED}
      />

      {/* NOT PLANNED */}
      <RoadmapSection
        status="not-planned"
        label="Not planned"
        dot="var(--border-strong)"
        description="Things people ask about that fitmacros has decided not to build, and why."
        items={NOT_PLANNED}
      />

      {/* FEEDBACK CTA */}
      <div style={feedbackCtaStyle} className="fm-road-cta">
        <div style={feedbackCtaInnerStyle}>
          <div>
            <h2 style={feedbackHeadStyle}>Something missing from this list?</h2>
            <p style={feedbackSubStyle}>Feature requests and product ideas from signed-in users go directly to the team. Everything gets read.</p>
          </div>
          <a href="/feedback" style={feedbackBtnStyle}>Send feedback</a>
        </div>
      </div>
    </div>
  );
}

function RoadmapSection({ label, dot, description, items, showTag = false }) {
  return (
    <div style={sectionStyle}>
      <div style={sectionHeaderStyle}>
        <div style={sectionLabelRowStyle}>
          <span style={{ ...dotStyle, background: dot }} />
          <span style={sectionLabelStyle}>{label}</span>
        </div>
        <p style={sectionDescStyle}>{description}</p>
      </div>
      <div className="fm-road-grid" style={roadGridStyle}>
        {items.map((item) => (
          <div key={item.title} style={itemCardStyle}>
            {showTag && item.tag ? <div style={itemTagStyle}>{item.tag}</div> : null}
            <div style={itemTitleStyle}>{item.title}</div>
            <p style={itemDescStyle}>{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

const css = `
  .fm-road-h1 { font-size: clamp(24px, 4vw, 34px) !important; }
  .fm-road-grid {
    display: grid !important;
    grid-template-columns: repeat(3, 1fr) !important;
    gap: 12px !important;
  }
  .fm-road-cta { background: color-mix(in srgb, var(--accent) 3%, var(--bg)); }
  @media (max-width: 768px) {
    .fm-road-grid { grid-template-columns: 1fr !important; }
  }
  @media (max-width: 960px) and (min-width: 769px) {
    .fm-road-grid { grid-template-columns: repeat(2, 1fr) !important; }
  }
`;

const pageStyle = { display: 'flex', flexDirection: 'column', gap: 0 };
const pageHeaderStyle = { paddingBottom: 40, borderBottom: '1px solid var(--border)', display: 'grid', gap: 12 };
const eyebrowStyle = { fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-muted)' };
const h1Style = { margin: 0, fontWeight: 'var(--font-weight-semibold)', letterSpacing: '-0.02em', color: 'var(--type-color-page-title)', lineHeight: 1.15 };
const subStyle = { margin: 0, fontSize: 16, color: 'var(--type-color-page-description)', lineHeight: 'var(--line-height-loose)', maxWidth: 560 };

const sectionStyle = { borderTop: '1px solid var(--border)', paddingTop: 40, paddingBottom: 40 };
const sectionHeaderStyle = { marginBottom: 24, display: 'grid', gap: 6 };
const sectionLabelRowStyle = { display: 'flex', alignItems: 'center', gap: 10 };
const dotStyle = { width: 9, height: 9, borderRadius: '50%', flexShrink: 0 };
const sectionLabelStyle = { fontSize: 14, fontWeight: 700, color: 'var(--type-color-card-title)' };
const sectionDescStyle = { margin: 0, fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6, maxWidth: 520 };

const roadGridStyle = {};
const itemCardStyle = { padding: '20px', border: '1px solid var(--border)', borderRadius: 10, background: 'var(--surface)', display: 'grid', gap: 8, alignContent: 'start' };
const itemTagStyle = { fontSize: 11, fontWeight: 600, color: '#f59e0b', padding: '2px 8px', borderRadius: 4, background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', width: 'fit-content', letterSpacing: '0.03em' };
const itemTitleStyle = { fontSize: 14, fontWeight: 600, color: 'var(--type-color-card-title)', lineHeight: 1.35 };
const itemDescStyle = { margin: 0, fontSize: 13, color: 'var(--type-color-card-body)', lineHeight: 'var(--line-height-loose)' };

const feedbackCtaStyle = { borderTop: '1px solid var(--border)', padding: '52px 0' };
const feedbackCtaInnerStyle = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' };
const feedbackHeadStyle = { margin: 0, fontSize: 'clamp(18px, 3vw, 22px)', fontWeight: 700, color: 'var(--type-color-page-title)', letterSpacing: '-0.02em' };
const feedbackSubStyle = { margin: '6px 0 0', fontSize: 14, color: 'var(--type-color-page-description)' };
const feedbackBtnStyle = { padding: '12px 22px', borderRadius: 10, border: 'none', background: 'var(--button-bg)', color: 'var(--button-text)', fontSize: 14, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer', textDecoration: 'none', display: 'inline-block' };
