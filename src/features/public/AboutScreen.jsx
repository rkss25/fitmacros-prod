import { useEffect } from 'react';
import { trackEvent } from '../../lib/observability/analytics';
import { analyticsEvents } from '../../lib/observability/eventCatalog';
import PublicPageHeader from './components/layout/PublicPageHeader';
import PublicSection from './components/layout/PublicSection';
import PublicSectionIntro from './components/layout/PublicSectionIntro';
import PublicCtaBand from './components/layout/PublicCtaBand';

export default function AboutScreen({ onNavigateToLogin = null }) {
  useEffect(() => {
    trackEvent(analyticsEvents.publicCtaClicked, { page: 'about', pathname: '/about' });
  }, []);

  function goToLogin() {
    if (typeof onNavigateToLogin === 'function') onNavigateToLogin('/login');
    else if (typeof window !== 'undefined') window.location.assign('/login');
  }

  return (
    <div>
      <style>{css}</style>

      {/* ── STANDARD PAGE HEADER ── */}
      <PublicPageHeader
        eyebrow="Company"
        title="Built for people who track seriously."
        description="fitmacros exists because there is a real gap between what most nutrition apps are optimised for and what a person who actually tracks their macros needs every single day."
      />

      {/* ── ORIGIN ── */}
      <PublicSection divider>
        <div className="fm-about-split" style={splitBase}>
          <div style={splitLeft}>
            <PublicSectionIntro eyebrow="Why fitmacros exists" title="Most nutrition apps are built to keep you inside them." />
          </div>
          <div style={splitRight}>
            <p style={bodyP}>Most nutrition apps are optimised for engagement, not for the person using them. More screens, more prompts, more content, more coaching nudges — everything designed to maximise time in the app, not time away from it with your nutrition actually handled.</p>
            <p style={bodyP}>fitmacros is taking the opposite approach. The measure of success is how quickly you can log your meals and get back to your day. Not how long you stay scrolling. Not how many features you interact with. Just: did you hit your targets, and did logging them take less than two minutes?</p>
            <p style={bodyP}>That is a narrower, harder promise than "everything in one app." It is also a more honest one.</p>
          </div>
        </div>
      </PublicSection>

      {/* ── PHILOSOPHY CARDS ── */}
      <PublicSection divider tone="soft">
        <PublicSectionIntro eyebrow="Product philosophy" title="Four things fitmacros actually believes." />
        <div style={{ height: 24 }} />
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
      </PublicSection>

      {/* ── DIFFERENTIATION ── */}
      <PublicSection divider>
        <div className="fm-about-split" style={splitBase}>
          <div style={splitLeft}>
            <PublicSectionIntro eyebrow="What makes fitmacros different" title="Restraint is the product." />
          </div>
          <div style={splitRight}>
            <p style={bodyP}>The honest answer to what makes fitmacros different is what it is not trying to become. Not a recipe platform. Not a coaching app. Not a social product. Not the largest food database available. Not a wellness content feed.</p>
            <p style={bodyP}>fitmacros is trying to be the best daily macro workflow for people who already have some structure in how they eat. That means fast logging, smart reuse, useful interpretation of your own data, and a mobile experience (coming soon) that carries the same discipline as the web product.</p>
            <p style={bodyP}>Growth comes from making the product better for the people already using it — not from adding features that dilute what it is good at.</p>
          </div>
        </div>
      </PublicSection>

      {/* ── TRUST / NOT PLANNED ── */}
      <PublicSection divider tone="soft">
        <PublicSectionIntro eyebrow="What fitmacros will never do" title="Some commitments are worth making explicitly." />
        <div style={{ height: 24 }} />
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
      </PublicSection>

      {/* ── WHERE IT'S GOING ── */}
      <PublicSection divider>
        <div className="fm-about-split" style={splitBase}>
          <div style={splitLeft}>
            <PublicSectionIntro eyebrow="What's next" title="Web-first now. Mobile next. Smarter over time." />
          </div>
          <div style={splitRight}>
            <p style={bodyP}>fitmacros is in a focused web-first phase. iOS and Android apps are in active development. The roadmap prioritises the things that make daily use genuinely better: faster logging, stronger template workflows, smarter pattern detection, and a mobile experience that feels like the same product — not a different one.</p>
            <p style={bodyP}>Longer term, the product gets smarter as your data accumulates. Better projections, better pattern detection, better personalisation of what insights are actually relevant to your specific eating pattern. Not AI for the sake of it — AI because your own history is genuinely useful if interpreted well.</p>
            <a href="/roadmap" style={roadmapLink}>See the full roadmap →</a>
          </div>
        </div>
      </PublicSection>

      {/* ── CTA ── */}
      <PublicCtaBand
        title="See what it actually feels like to use."
        description="The free plan is the full core workflow. No card required. Upgrade if and when it earns it."
        primaryLabel="Start tracking free"
        onPrimary={goToLogin}
      />
    </div>
  );
}

// ── CSS ───────────────────────────────────────────────────────────────────────
const css = `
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
  }
  .fm-never-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
  }
  @media (max-width: 900px) {
    .fm-about-split { grid-template-columns: 1fr !important; gap: 20px !important; }
    .fm-about-cards { grid-template-columns: 1fr !important; }
    .fm-never-grid { grid-template-columns: 1fr !important; }
  }
`;

// ── STYLES ────────────────────────────────────────────────────────────────────
const splitBase = {};
const splitLeft = { display: 'grid', gap: 12, alignContent: 'start' };
const splitRight = { display: 'grid', gap: 16 };
const bodyP = { margin: 0, fontSize: 15, color: 'var(--type-color-page-description)', lineHeight: 1.75 };
const roadmapLink = { fontSize: 14, fontWeight: 600, color: 'var(--text)', textDecoration: 'none', borderBottom: '1px solid var(--border)', paddingBottom: 1 };

// Philosophy cards
const philCard = { background: 'var(--bg)', padding: '32px 28px', display: 'grid', gap: 10, alignContent: 'start' };
const philNum = { fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', opacity: 0.4, letterSpacing: '0.05em' };
const philTitle = { fontSize: 15, fontWeight: 600, color: 'var(--type-color-card-title)', lineHeight: 1.3 };
const philBody = { margin: 0, fontSize: 15, color: 'var(--type-color-card-body)', lineHeight: 1.75 };

// Trust cards
const trustCard = { display: 'flex', gap: 14, padding: '20px', border: '1px solid var(--border)', borderRadius: 10, background: 'var(--surface)', alignItems: 'flex-start' };
const trustCheck = { color: 'var(--success)', fontWeight: 700, fontSize: 16, flexShrink: 0, marginTop: 1 };
const trustLabel = { fontSize: 14, fontWeight: 600, color: 'var(--type-color-card-title)', marginBottom: 4 };
const trustBody = { margin: 0, fontSize: 13, color: 'var(--type-color-card-body)', lineHeight: 1.75 };
