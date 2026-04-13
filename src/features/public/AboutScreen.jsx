import { useEffect } from 'react';
import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';

const inner = {
  maxWidth: 'var(--public-content-max-width)',
  margin: '0 auto', width: '100%',
  padding: '0 max(12px, env(safe-area-inset-right, 12px)) 0 max(12px, env(safe-area-inset-left, 12px))',
  boxSizing: 'border-box',
};

export default function AboutScreen({ onNavigateToLogin = null }) {
  useEffect(() => {
    trackEvent(analyticsEvents.publicCtaClicked, { page: 'about', pathname: '/about' });
  }, []);

  function goToLogin() {
    if (typeof onNavigateToLogin === 'function') onNavigateToLogin('/login');
    else if (typeof window !== 'undefined') window.location.assign('/login');
  }

  return (
    <div style={pageStyle}>
      <style>{css}</style>

      {/* ── HERO ── */}
      <section style={heroOuter}>
        <div style={inner}>
          <div style={heroInner}>
            <div style={heroTag}>
              <span style={heroTagDot} />
              Company
            </div>
            <h1 className="fm-about-h1" style={heroH1Base}>
              Built for people who track seriously.<br/>Not for people who want to be tracked.
            </h1>
            <p className="fm-about-sub" style={heroSubBase}>
              fitmacros exists because there is a real gap between what most nutrition apps are optimised for and what a person who actually tracks their macros needs every single day.
            </p>
          </div>
        </div>
      </section>

      {/* ── ORIGIN ── */}
      <section style={sectionOuter}>
        <div style={inner}>
          <div className="fm-about-split" style={splitBase}>
            <div style={splitLeft}>
              <div style={sectionEyebrow}>Why fitmacros exists</div>
              <h2 style={sectionH2}>Most nutrition apps are built to keep you inside them.</h2>
            </div>
            <div style={splitRight}>
              <p style={bodyP}>Most nutrition apps are optimised for engagement, not for the person using them. More screens, more prompts, more content, more coaching nudges — everything designed to maximise time in the app, not time away from it with your nutrition actually handled.</p>
              <p style={bodyP}>fitmacros is taking the opposite approach. The measure of success is how quickly you can log your meals and get back to your day. Not how long you stay scrolling. Not how many features you interact with. Just: did you hit your targets, and did logging them take less than two minutes?</p>
              <p style={bodyP}>That is a narrower, harder promise than "everything in one app." It is also a more honest one.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── PHILOSOPHY CARDS ── */}
      <section style={sectionOuter}>
        <div style={inner}>
          <div style={cardsHeaderStyle}>
            <div style={sectionEyebrow}>Product philosophy</div>
            <h2 style={sectionH2}>Four things fitmacros actually believes.</h2>
          </div>
          <div className="fm-about-cards" style={{}}>
            {[
              {
                num: '01',
                title: 'Macros first, always.',
                body: 'Protein, carbs, and fat are the primary lens. Not calories alone, not food scores, not habit streaks. The dashboard is built around your macro breakdown because that is what matters most to people who track seriously.',
              },
              {
                num: '02',
                title: 'Repeat meals are the real workflow.',
                body: 'Most people eat from a set of 30–40 familiar foods most of the time. Templates and saved meals are not a convenience feature — they are the core of what makes daily tracking sustainable at all.',
              },
              {
                num: '03',
                title: 'Intelligence that earns its place.',
                body: 'Insights should surface what you would miss by looking at one day at a time. Pattern detection, adherence trends, and projection tools exist to help you think, not to fill a dashboard with numbers you already knew.',
              },
              {
                num: '04',
                title: 'Premium that adds depth, not access.',
                body: 'The free plan is a real product, not a trial. Premium exists for people who are already using fitmacros and want more history, more planning tools, and fewer limits — not for people who want to use the product at all.',
              },
            ].map((card) => (
              <div key={card.num} style={philCard}>
                <div style={philNum}>{card.num}</div>
                <div style={philTitle}>{card.title}</div>
                <p style={philBody}>{card.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── DIFFERENTIATION ── */}
      <section style={sectionOuter}>
        <div style={inner}>
          <div className="fm-about-split" style={splitBase}>
            <div style={splitLeft}>
              <div style={sectionEyebrow}>What makes fitmacros different</div>
              <h2 style={sectionH2}>Restraint is the product.</h2>
            </div>
            <div style={splitRight}>
              <p style={bodyP}>The honest answer to what makes fitmacros different is what it is not trying to become. Not a recipe platform. Not a coaching app. Not a social product. Not the largest food database available. Not a wellness content feed.</p>
              <p style={bodyP}>fitmacros is trying to be the best daily macro workflow for people who already have some structure in how they eat. That means fast logging, smart reuse, useful interpretation of your own data, and a mobile experience (coming soon) that carries the same discipline as the web product.</p>
              <p style={bodyP}>Growth comes from making the product better for the people already using it — not from adding features that dilute what it is good at.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── TRUST / NOT PLANNED ── */}
      <section style={sectionOuter}>
        <div style={inner}>
          <div style={cardsHeaderStyle}>
            <div style={sectionEyebrow}>What fitmacros will never do</div>
            <h2 style={sectionH2}>Some commitments are worth making explicitly.</h2>
          </div>
          <div className="fm-never-grid" style={{}}>
            {[
              { label: 'No intrusive product clutter', body: 'fitmacros should stay focused on logging and insight clarity. Monetization must not turn the product into an attention trap.' },
              { label: 'No selling your data', body: 'What you eat is not a product. Your logging data is never sold or used to build advertising profiles.' },
              { label: 'No engagement traps', body: 'There are no streaks designed to create anxiety, no gamification layers, no dark patterns around cancellation.' },
              { label: 'No fake trial', body: 'The free plan is a real, permanent experience — not a countdown to a paywall. You can use fitmacros for free indefinitely.' },
            ].map((item) => (
              <div key={item.label} style={trustCard}>
                <div style={trustCheck}>✓</div>
                <div>
                  <div style={trustLabel}>{item.label}</div>
                  <p style={trustBody}>{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHERE IT'S GOING ── */}
      <section style={sectionOuter}>
        <div style={inner}>
          <div className="fm-about-split" style={splitBase}>
            <div style={splitLeft}>
              <div style={sectionEyebrow}>What's next</div>
              <h2 style={sectionH2}>Web-first now. Mobile next. Smarter over time.</h2>
            </div>
            <div style={splitRight}>
              <p style={bodyP}>fitmacros is in a focused web-first phase. iOS and Android apps are in active development. The roadmap prioritises the things that make daily use genuinely better: faster logging, stronger template workflows, smarter pattern detection, and a mobile experience that feels like the same product — not a different one.</p>
              <p style={bodyP}>Longer term, the product gets smarter as your data accumulates. Better projections, better pattern detection, better personalisation of what insights are actually relevant to your specific eating pattern. Not AI for the sake of it — AI because your own history is genuinely useful if interpreted well.</p>
              <a href="/roadmap" style={roadmapLink}>See the full roadmap →</a>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={ctaOuter} className="fm-about-cta">
        <div style={inner}>
          <div style={ctaInner}>
            <div style={ctaText}>
              <h2 style={ctaHead}>See what it actually feels like to use.</h2>
              <p style={ctaSub}>The free plan is the full core workflow. No card required. Upgrade if and when it earns it.</p>
            </div>
            <button style={ctaBtn} onClick={goToLogin}>Start tracking free</button>
          </div>
        </div>
      </section>
    </div>
  );
}

// ── CSS ───────────────────────────────────────────────────────────────────────
const css = `
  .fm-about-h1 { font-size: clamp(28px, 5vw, 46px) !important; }
  .fm-about-sub { font-size: 17px !important; }
  .fm-about-split {
    display: grid;
    grid-template-columns: 280px 1fr;
    gap: 60px;
    align-items: start;
  }
  .fm-about-cards {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1px;
    background: var(--border);
    border: 1px solid var(--border);
    border-radius: 12px;
    overflow: hidden;
    margin-top: 32px;
  }
  .fm-never-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
    margin-top: 32px;
  }
  .fm-about-cta { background: color-mix(in srgb, var(--accent) 3%, var(--bg)); }
  @media (max-width: 768px) {
    .fm-about-split { grid-template-columns: 1fr !important; gap: 20px !important; }
    .fm-about-cards { grid-template-columns: 1fr !important; }
    .fm-never-grid { grid-template-columns: 1fr !important; }
    .fm-about-h1 { font-size: clamp(24px, 7vw, 32px) !important; }
    .fm-about-sub { font-size: 15px !important; }
  }
`;

// ── STYLES ────────────────────────────────────────────────────────────────────
const pageStyle = { display: 'flex', flexDirection: 'column' };

// Hero
const heroOuter = { width: '100%', borderBottom: '1px solid var(--border)' };
const heroInner = { padding: '72px 0 64px', display: 'grid', gap: 24, maxWidth: 680 };
const heroTag = { display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-muted)', padding: '5px 12px', borderRadius: 999, border: '1px solid var(--border-strong)' };
const heroTagDot = { width: 7, height: 7, borderRadius: '50%', background: 'var(--success)', flexShrink: 0 };
const heroH1Base = { margin: 0, fontWeight: 'var(--font-weight-semibold)', lineHeight: 1.1, letterSpacing: '-0.03em', color: 'var(--type-color-page-title)' };
const heroSubBase = { margin: 0, lineHeight: 'var(--line-height-loose)', color: 'var(--type-color-page-description)' };

// Sections
const sectionOuter = { width: '100%', borderTop: '1px solid var(--border)', padding: '52px 0' };

// Split layout
const splitBase = {};
const splitLeft = { display: 'grid', gap: 12, alignContent: 'start' };
const splitRight = { display: 'grid', gap: 16 };
const sectionEyebrow = { fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-muted)' };
const sectionH2 = { margin: 0, fontSize: 'clamp(18px, 3vw, 24px)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--type-color-page-title)', lineHeight: 1.25, letterSpacing: '-0.02em' };
const bodyP = { margin: 0, fontSize: 'var(--type-size-body)', color: 'var(--type-color-page-description)', lineHeight: 'var(--line-height-loose)' };
const roadmapLink = { fontSize: 14, fontWeight: 600, color: 'var(--text)', textDecoration: 'none', borderBottom: '1px solid var(--border)', paddingBottom: 1 };

// Cards header
const cardsHeaderStyle = { display: 'grid', gap: 8 };

// Philosophy cards
const philCard = { background: 'var(--bg)', padding: '32px 28px', display: 'grid', gap: 10, alignContent: 'start' };
const philNum = { fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', opacity: 0.4, letterSpacing: '0.05em' };
const philTitle = { fontSize: 15, fontWeight: 600, color: 'var(--type-color-card-title)', lineHeight: 1.3 };
const philBody = { margin: 0, fontSize: 'var(--type-size-body)', color: 'var(--type-color-card-body)', lineHeight: 'var(--line-height-loose)' };

// Trust cards
const trustCard = { display: 'flex', gap: 14, padding: '20px', border: '1px solid var(--border)', borderRadius: 10, background: 'var(--surface)', alignItems: 'flex-start' };
const trustCheck = { color: 'var(--success)', fontWeight: 700, fontSize: 16, flexShrink: 0, marginTop: 1 };
const trustLabel = { fontSize: 14, fontWeight: 600, color: 'var(--type-color-card-title)', marginBottom: 4 };
const trustBody = { margin: 0, fontSize: 13, color: 'var(--type-color-card-body)', lineHeight: 'var(--line-height-loose)' };

// CTA
const ctaOuter = { width: '100%', borderTop: '1px solid var(--border)', padding: '64px 0' };
const ctaInner = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 32, flexWrap: 'wrap' };
const ctaText = { display: 'grid', gap: 8, maxWidth: 480 };
const ctaHead = { margin: 0, fontSize: 'clamp(20px, 3vw, 26px)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--type-color-page-title)', letterSpacing: '-0.02em' };
const ctaSub = { margin: 0, fontSize: 'var(--type-size-body)', color: 'var(--type-color-page-description)', lineHeight: 'var(--line-height-loose)' };
const ctaBtn = { padding: '13px 26px', borderRadius: 10, border: 'none', background: 'var(--button-bg)', color: 'var(--button-text)', fontSize: 15, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer', whiteSpace: 'nowrap' };
