import { useEffect, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Brain,
  Clock3,
  History,
  Layers3,
  LineChart,
  RefreshCcw,
  Sparkles,
  Target,
  Wand2,
} from 'lucide-react';

import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { typography } from '../../styles/typography';

const productPillars = [
  {
    title: 'Daily rhythm',
    description:
      'Today is built for repeat use, so calories, protein, carbs, and fat stay quick to read and quicker to log.',
    icon: Clock3,
    accent: 'Fast daily logging',
  },
  {
    title: 'Signal',
    description:
      'Insights surfaces trends, momentum, consistency, and macro balance without turning progress into dashboard noise.',
    icon: LineChart,
    accent: 'Clear progress reading',
  },
  {
    title: 'Repeatability',
    description:
      'Templates, saved structure, and reusable flows keep familiar meals efficient instead of repetitive.',
    icon: Layers3,
    accent: 'Built for routines',
  },
  {
    title: 'Experience',
    description:
      'The product stays focused, compact, and teachable for people who want clarity instead of clutter.',
    icon: Sparkles,
    accent: 'Cleaner by design',
  },
];

const capabilityRows = [
  {
    title: 'Adjustments',
    description:
      'Make controlled calorie updates when your routine changes without losing sight of the plan you were following.',
    icon: RefreshCcw,
  },
  {
    title: 'Simulator',
    description:
      'Play with targets and assumptions before committing so users can understand what a plan may realistically feel like.',
    icon: Target,
  },
  {
    title: 'History',
    description:
      'Review entries, patterns, and changes with a more deliberate archive of what actually happened over time.',
    icon: History,
  },
  {
    title: 'Auto-log',
    description:
      'Reduce repeat effort with automation that supports consistency when meals and habits stay familiar.',
    icon: Wand2,
  },
  {
    title: 'Insights',
    description:
      'See calories, macros, and adherence from a product view that helps users interpret progress, not just store entries.',
    icon: BarChart3,
  },
  {
    title: 'Onboarding that teaches',
    description:
      'fitmacros helps beginners understand targets, tracking habits, and what the numbers actually mean before daily use begins.',
    icon: Brain,
  },
];

const howItWorks = [
  {
    step: '01',
    title: 'Learn the setup',
    description: 'Onboarding explains the basics so the numbers feel understandable from day one.',
  },
  {
    step: '02',
    title: 'Set targets',
    description: 'Start with calorie and macro goals that match the routine you are trying to hold.',
  },
  {
    step: '03',
    title: 'Log faster',
    description: 'Use daily logging, templates, and auto-log support to keep repeat tracking efficient.',
  },
  {
    step: '04',
    title: 'Adjust deliberately',
    description: 'Refine the plan with adjustments and simulator views instead of guessing blindly.',
  },
  {
    step: '05',
    title: 'Read the signal',
    description: 'Open history and insights to review consistency, balance, and trend direction over time.',
  },
];

const heroMetrics = [
  { label: 'Tracking', value: 'Macros + calories' },
  { label: 'Built around', value: 'Repeat use' },
  { label: 'Differentiator', value: 'Readable signal' },
];

const insightSignals = [
  'Weekly calorie direction',
  'Macro balance over time',
  'Consistency and drift',
  'Routine adherence cues',
];

export default function LandingPage({ onNavigate }) {
  const compact = useCompactLayout();

  function scrollToId(id) {
    if (typeof document === 'undefined') {
      return;
    }

    const element = document.getElementById(id);
    if (!element) {
      return;
    }

    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <section style={pageStyle}>
      <div style={ambientHaloPrimaryStyle} aria-hidden="true" />
      <div style={ambientHaloSecondaryStyle} aria-hidden="true" />

      <Card variant="hero" style={heroCardStyle}>
        <div
          style={{
            ...heroGridStyle,
            ...(compact ? heroGridCompactStyle : null),
          }}
        >
          <div style={heroCopyStyle}>
            <div style={eyebrowWrapStyle}>
              <span style={eyebrowPillStyle}>
                <Sparkles size={14} strokeWidth={2.2} />
                <span>premium macro tracking</span>
              </span>
            </div>

            <h1 style={headlineStyle}>
              fitmacros is built for people who want fast logging, clearer signal, and a calmer daily tracking experience.
            </h1>

            <p style={descriptionStyle}>
              Track calories and macros with a product system focused on daily rhythm,
              smarter review, repeatable logging, guided onboarding, and progress that is easier to understand.
            </p>

            <div style={ctaRowStyle}>
              <Button onClick={() => onNavigate?.('/sign-in')} title="Start tracking with fitmacros">
                <span style={buttonContentStyle}>
                  <span>Start Tracking</span>
                  <ArrowRight size={14} strokeWidth={2.2} />
                </span>
              </Button>
              <Button
                variant="secondary"
                onClick={() => scrollToId('landing-value')}
                title="Explore fitmacros features"
              >
                Explore Features
              </Button>
            </div>

            <div style={heroStatsGridStyle}>
              {heroMetrics.map((item) => (
                <div key={item.label} style={heroStatCardStyle}>
                  <div style={heroStatLabelStyle}>{item.label}</div>
                  <div style={heroStatValueStyle}>{item.value}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={visualColumnStyle}>
            <div style={heroVisualStackStyle}>
              <Card variant="subtle" style={commandDeckCardStyle}>
                <div style={surfaceGridTextureStyle} aria-hidden="true" />
                <div style={visualHeaderRowStyle}>
                  <div style={panelEyebrowStyle}>Product surface</div>
                  <div style={statusPillStyle}>Focused workflow</div>
                </div>

                <div style={heroMetricWrapStyle}>
                  <div style={heroMetricValueStyle}>Daily rhythm</div>
                  <div style={heroMetricMetaStyle}>
                    A cleaner tracking loop for targets, logging, templates, and quick review.
                  </div>
                </div>

                <div style={surfaceRailStyle}>
                  <div style={railRowStyle}>
                    <span style={railLabelStyle}>Today</span>
                    <span style={railValueStyle}>Fast entry + progress context</span>
                  </div>
                  <div style={railRowStyle}>
                    <span style={railLabelStyle}>History</span>
                    <span style={railValueStyle}>Review what actually happened</span>
                  </div>
                  <div style={railRowStyle}>
                    <span style={railLabelStyle}>Insights</span>
                    <span style={railValueStyle}>Readable trends and consistency</span>
                  </div>
                </div>
              </Card>

              <div
                style={{
                  ...visualSplitGridStyle,
                  ...(compact ? singleColumnGridStyle : null),
                }}
              >
                <Card variant="subtle" style={miniPanelStyle}>
                  <div style={miniPanelHeaderStyle}>
                    <Activity size={15} strokeWidth={2.2} />
                    <span>Repeat logging</span>
                  </div>
                  <p style={miniPanelCopyStyle}>
                    Templates and auto-log support reduce friction when the day looks familiar.
                  </p>
                </Card>

                <Card variant="subtle" style={miniPanelStyle}>
                  <div style={miniPanelHeaderStyle}>
                    <Target size={15} strokeWidth={2.2} />
                    <span>Plan control</span>
                  </div>
                  <p style={miniPanelCopyStyle}>
                    Adjustments and simulator views help users think before they commit to a target.
                  </p>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <section id="landing-value" style={sectionStyle}>
        <div style={sectionHeadingWrapStyle}>
          <div style={sectionEyebrowStyle}>Product value</div>
          <h2 style={sectionTitleStyle}>A tracking system designed around how people actually use it.</h2>
          <p style={sectionDescriptionStyle}>
            fitmacros is not just a food log. It combines fast daily entry with better progress reading and more deliberate support around targets and consistency.
          </p>
        </div>

        <div style={pillarGridStyle}>
          {productPillars.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} variant="subtle" style={pillarCardStyle}>
                <div style={pillarHeaderStyle}>
                  <span style={pillarIconStyle}>
                    <Icon size={16} strokeWidth={2.2} />
                  </span>
                  <span style={pillarAccentStyle}>{item.accent}</span>
                </div>
                <h3 style={pillarTitleStyle}>{item.title}</h3>
                <p style={pillarDescriptionStyle}>{item.description}</p>
              </Card>
            );
          })}
        </div>
      </section>

      <section id="landing-insights" style={sectionStyle}>
        <div style={sectionHeadingWrapStyle}>
          <div style={sectionEyebrowStyle}>Insights and progress</div>
          <h2 style={sectionTitleStyle}>See trends, consistency, and macro balance without dashboard clutter.</h2>
        </div>

        <div
          style={{
            ...insightsGridStyle,
            ...(compact ? singleColumnGridStyle : null),
          }}
        >
          <Card variant="subtle" style={insightPrimaryCardStyle}>
            <div style={insightCardHeaderStyle}>
              <div>
                <div style={panelEyebrowStyle}>Signal surface</div>
                <div style={insightTitleStyle}>Readable progress, not just stored data.</div>
              </div>
              <div style={statusPillStyle}>High-signal view</div>
            </div>

            <div style={chartSurfaceStyle} aria-hidden="true">
              <div style={chartBaselineStyle} />
              <div style={chartLineStyle} />
              <div style={chartGlowStyle} />
              <div style={chartBarsWrapStyle}>
                {Array.from({ length: 12 }).map((_, index) => (
                  <span
                    key={`bar-${index + 1}`}
                    style={{
                      ...chartBarStyle,
                      height: `${42 + ((index * 11) % 34)}px`,
                    }}
                  />
                ))}
              </div>
            </div>

            <div style={signalGridStyle}>
              {insightSignals.map((item) => (
                <div key={item} style={signalPillStyle}>
                  {item}
                </div>
              ))}
            </div>
          </Card>

          <div
            style={{
              ...capabilityGridStyle,
              ...(compact ? singleColumnGridStyle : null),
            }}
          >
            {capabilityRows.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} variant="subtle" style={capabilityCardStyle}>
                  <div style={capabilityHeaderStyle}>
                    <span style={capabilityIconStyle}>
                      <Icon size={15} strokeWidth={2.2} />
                    </span>
                    <h3 style={capabilityTitleStyle}>{item.title}</h3>
                  </div>
                  <p style={capabilityDescriptionStyle}>{item.description}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section id="landing-how" style={sectionStyle}>
        <div style={sectionHeadingWrapStyle}>
          <div style={sectionEyebrowStyle}>How it works</div>
          <h2 style={sectionTitleStyle}>Simple enough to stay fast, structured enough to stay useful.</h2>
        </div>

        <div style={stepGridStyle}>
          {howItWorks.map((item) => (
            <Card key={item.step} variant="subtle" style={stepCardStyle}>
              <div style={stepNumberStyle}>{item.step}</div>
              <h3 style={stepTitleStyle}>{item.title}</h3>
              <p style={stepDescriptionStyle}>{item.description}</p>
            </Card>
          ))}
        </div>
      </section>

      <Card
        variant="hero"
        style={{
          ...closingCardStyle,
          ...(compact ? singleColumnGridStyle : null),
        }}
      >
        <div style={closingCopyStyle}>
          <div style={sectionEyebrowStyle}>Start with fitmacros</div>
          <h2 style={closingTitleStyle}>A premium tracking experience built for clarity, routine, and better reading of progress.</h2>
          <p style={closingDescriptionStyle}>
            Enter through a dedicated sign-in flow, set your targets, and start tracking with a product designed to stay useful every day.
          </p>
        </div>

        <div style={closingActionsStyle}>
          <Button onClick={() => onNavigate?.('/sign-in')}>Start Tracking</Button>
          <Button variant="secondary" onClick={() => scrollToId('landing-insights')}>
            Explore Features
          </Button>
        </div>
      </Card>
    </section>
  );
}

function useCompactLayout() {
  const [compact, setCompact] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 920 : false
  );

  useEffect(() => {
    function handleResize() {
      setCompact(window.innerWidth <= 920);
    }

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return compact;
}

const pageStyle = {
  position: 'relative',
  display: 'grid',
  gap: 18,
  paddingBottom: 8,
};

const heroCardStyle = {
  position: 'relative',
  overflow: 'hidden',
  display: 'grid',
  gap: 16,
  padding: 'clamp(18px, 3vw, 28px)',
  minHeight:
    'min(760px, calc(var(--app-height) - var(--header-offset-height) - var(--public-footer-total-height) - 28px))',
};

const heroGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1.08fr) minmax(300px, 0.92fr)',
  gap: 18,
  alignItems: 'stretch',
};

const heroGridCompactStyle = {
  gridTemplateColumns: '1fr',
};

const singleColumnGridStyle = {
  gridTemplateColumns: '1fr',
};

const heroCopyStyle = {
  position: 'relative',
  zIndex: 2,
  display: 'grid',
  alignContent: 'start',
  gap: 14,
};

const eyebrowWrapStyle = {
  display: 'flex',
  alignItems: 'center',
};

const eyebrowPillStyle = {
  ...typography.helper,
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  minHeight: 28,
  padding: '0 10px',
  borderRadius: 'var(--radius-pill)',
  border: '1px solid color-mix(in srgb, var(--accent) 22%, var(--border))',
  background: 'color-mix(in srgb, var(--accent) 8%, var(--surface-elevated))',
  color: 'var(--text)',
  letterSpacing: '0.02em',
  textTransform: 'uppercase',
};

const headlineStyle = {
  ...typography.pageTitle,
  margin: 0,
  maxWidth: 640,
  lineHeight: 'var(--line-height-display)',
  letterSpacing: 'var(--letter-spacing-display)',
  color: 'var(--text)',
};

const descriptionStyle = {
  ...typography.body,
  margin: 0,
  maxWidth: 600,
  color: 'var(--text-muted)',
};

const ctaRowStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 10,
  alignItems: 'center',
};

const buttonContentStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
};

const heroStatsGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
  gap: 10,
  maxWidth: 640,
};

const heroStatCardStyle = {
  display: 'grid',
  gap: 6,
  padding: '12px 13px',
  borderRadius: 'var(--radius-lg)',
  border: '1px solid var(--divider)',
  background: 'color-mix(in srgb, var(--surface-elevated) 92%, transparent)',
};

const heroStatLabelStyle = {
  ...typography.helper,
  color: 'var(--text-muted)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
};

const heroStatValueStyle = {
  ...typography.bodyStrong,
  color: 'var(--text)',
};

const visualColumnStyle = {
  position: 'relative',
  minWidth: 0,
  display: 'grid',
};

const heroVisualStackStyle = {
  position: 'relative',
  zIndex: 2,
  display: 'grid',
  gap: 12,
};

const commandDeckCardStyle = {
  position: 'relative',
  overflow: 'hidden',
  display: 'grid',
  gap: 14,
  minHeight: 292,
};

const surfaceGridTextureStyle = {
  position: 'absolute',
  inset: 0,
  backgroundImage:
    'linear-gradient(to right, color-mix(in srgb, var(--divider) 42%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--divider) 34%, transparent) 1px, transparent 1px)',
  backgroundSize: '22px 22px',
  opacity: 0.2,
  pointerEvents: 'none',
};

const visualHeaderRowStyle = {
  position: 'relative',
  display: 'flex',
  justifyContent: 'space-between',
  gap: 10,
  alignItems: 'center',
  flexWrap: 'wrap',
};

const panelEyebrowStyle = {
  ...typography.helper,
  color: 'var(--text-muted)',
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
};

const statusPillStyle = {
  ...typography.helper,
  minHeight: 26,
  display: 'inline-flex',
  alignItems: 'center',
  padding: '0 10px',
  borderRadius: 'var(--radius-pill)',
  background: 'color-mix(in srgb, var(--premium) 14%, var(--surface-elevated))',
  border: '1px solid color-mix(in srgb, var(--premium) 26%, var(--divider))',
  color: 'var(--text)',
};

const heroMetricWrapStyle = {
  position: 'relative',
  display: 'grid',
  gap: 6,
};

const heroMetricValueStyle = {
  ...typography.pageTitle,
  margin: 0,
  color: 'var(--text)',
};

const heroMetricMetaStyle = {
  ...typography.body,
  margin: 0,
  maxWidth: 460,
  color: 'var(--text-muted)',
};

const surfaceRailStyle = {
  position: 'relative',
  display: 'grid',
  gap: 10,
};

const railRowStyle = {
  display: 'grid',
  gridTemplateColumns: '96px minmax(0, 1fr)',
  gap: 12,
  alignItems: 'center',
  padding: '10px 0',
  borderTop: '1px solid color-mix(in srgb, var(--divider) 76%, transparent)',
};

const railLabelStyle = {
  ...typography.control,
  color: 'var(--text-muted)',
};

const railValueStyle = {
  ...typography.bodyStrong,
  color: 'var(--text)',
};

const visualSplitGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 12,
};

const miniPanelStyle = {
  display: 'grid',
  gap: 8,
  minWidth: 0,
};

const miniPanelHeaderStyle = {
  ...typography.control,
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  color: 'var(--text)',
};

const miniPanelCopyStyle = {
  ...typography.body,
  margin: 0,
  color: 'var(--text-muted)',
};

const sectionStyle = {
  display: 'grid',
  gap: 14,
};

const sectionHeadingWrapStyle = {
  display: 'grid',
  gap: 8,
  maxWidth: 720,
};

const sectionEyebrowStyle = {
  ...typography.helper,
  color: 'var(--accent)',
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
};

const sectionTitleStyle = {
  ...typography.pageTitle,
  margin: 0,
  color: 'var(--text)',
};

const sectionDescriptionStyle = {
  ...typography.body,
  margin: 0,
  color: 'var(--text-muted)',
};

const pillarGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  gap: 12,
};

const pillarCardStyle = {
  display: 'grid',
  gap: 10,
  minWidth: 0,
};

const pillarHeaderStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 10,
};

const pillarIconStyle = {
  width: 32,
  height: 32,
  borderRadius: 'var(--radius-md)',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'color-mix(in srgb, var(--accent) 10%, var(--surface-elevated))',
  border: '1px solid color-mix(in srgb, var(--accent) 22%, var(--divider))',
  color: 'var(--text)',
};

const pillarAccentStyle = {
  ...typography.helper,
  color: 'var(--text-muted)',
};

const pillarTitleStyle = {
  ...typography.sectionTitle,
  margin: 0,
  color: 'var(--text)',
};

const pillarDescriptionStyle = {
  ...typography.body,
  margin: 0,
  color: 'var(--text-muted)',
};

const insightsGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1.05fr) minmax(0, 0.95fr)',
  gap: 12,
};

const insightPrimaryCardStyle = {
  display: 'grid',
  gap: 14,
  minWidth: 0,
};

const insightCardHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  gap: 12,
  alignItems: 'start',
  flexWrap: 'wrap',
};

const insightTitleStyle = {
  ...typography.sectionTitle,
  color: 'var(--text)',
};

const chartSurfaceStyle = {
  position: 'relative',
  minHeight: 198,
  borderRadius: 'var(--radius-xl)',
  border: '1px solid color-mix(in srgb, var(--divider) 84%, transparent)',
  background:
    'radial-gradient(circle at 50% 16%, color-mix(in srgb, var(--premium) 18%, transparent), transparent 48%), color-mix(in srgb, var(--surface-elevated) 94%, transparent)',
  overflow: 'hidden',
};

const chartBaselineStyle = {
  position: 'absolute',
  left: 16,
  right: 16,
  bottom: 34,
  height: 1,
  background: 'color-mix(in srgb, var(--divider) 86%, transparent)',
};

const chartLineStyle = {
  position: 'absolute',
  left: 18,
  right: 18,
  top: 38,
  bottom: 44,
  background:
    'linear-gradient(135deg, transparent 0 8%, color-mix(in srgb, var(--accent) 56%, transparent) 8% 12%, transparent 12% 20%, color-mix(in srgb, var(--accent) 64%, transparent) 20% 26%, transparent 26% 36%, color-mix(in srgb, var(--premium) 52%, transparent) 36% 42%, transparent 42% 52%, color-mix(in srgb, var(--accent) 60%, transparent) 52% 59%, transparent 59% 68%, color-mix(in srgb, var(--premium) 56%, transparent) 68% 74%, transparent 74% 100%)',
  maskImage:
    'linear-gradient(to bottom, transparent 0, black 20%, black 80%, transparent 100%)',
  opacity: 0.9,
};

const chartGlowStyle = {
  position: 'absolute',
  inset: '24px 40px 46px',
  background:
    'radial-gradient(circle, color-mix(in srgb, var(--accent) 12%, transparent), transparent 70%)',
  pointerEvents: 'none',
};

const chartBarsWrapStyle = {
  position: 'absolute',
  left: 18,
  right: 18,
  bottom: 35,
  display: 'grid',
  gridTemplateColumns: 'repeat(12, minmax(0, 1fr))',
  gap: 6,
  alignItems: 'end',
};

const chartBarStyle = {
  borderRadius: '999px 999px 0 0',
  background:
    'linear-gradient(180deg, color-mix(in srgb, var(--premium) 84%, white 6%), color-mix(in srgb, var(--accent) 48%, var(--surface-elevated)))',
  opacity: 0.74,
};

const signalGridStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 8,
};

const signalPillStyle = {
  ...typography.helper,
  minHeight: 28,
  display: 'inline-flex',
  alignItems: 'center',
  padding: '0 10px',
  borderRadius: 'var(--radius-pill)',
  border: '1px solid var(--divider)',
  background: 'var(--surface-elevated)',
  color: 'var(--text-muted)',
};

const capabilityGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 12,
};

const capabilityCardStyle = {
  display: 'grid',
  gap: 10,
  minWidth: 0,
};

const capabilityHeaderStyle = {
  display: 'grid',
  gap: 10,
};

const capabilityIconStyle = {
  width: 30,
  height: 30,
  borderRadius: 'var(--radius-md)',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'color-mix(in srgb, var(--accent) 10%, var(--surface-elevated))',
  border: '1px solid color-mix(in srgb, var(--accent) 18%, var(--divider))',
  color: 'var(--text)',
};

const capabilityTitleStyle = {
  ...typography.sectionTitle,
  margin: 0,
  color: 'var(--text)',
};

const capabilityDescriptionStyle = {
  ...typography.body,
  margin: 0,
  color: 'var(--text-muted)',
};

const stepGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
  gap: 12,
};

const stepCardStyle = {
  display: 'grid',
  gap: 10,
  minWidth: 0,
};

const stepNumberStyle = {
  ...typography.helper,
  color: 'var(--accent)',
};

const stepTitleStyle = {
  ...typography.sectionTitle,
  margin: 0,
  color: 'var(--text)',
};

const stepDescriptionStyle = {
  ...typography.body,
  margin: 0,
  color: 'var(--text-muted)',
};

const closingCardStyle = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) auto',
  gap: 14,
  alignItems: 'center',
  padding: 'clamp(18px, 3vw, 24px)',
};

const closingCopyStyle = {
  display: 'grid',
  gap: 8,
  minWidth: 0,
};

const closingTitleStyle = {
  ...typography.pageTitle,
  margin: 0,
  color: 'var(--text)',
};

const closingDescriptionStyle = {
  ...typography.body,
  margin: 0,
  maxWidth: 640,
  color: 'var(--text-muted)',
};

const closingActionsStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 10,
  justifyContent: 'flex-end',
};

const ambientHaloPrimaryStyle = {
  position: 'absolute',
  top: 24,
  right: '10%',
  width: 320,
  height: 320,
  borderRadius: 999,
  background:
    'radial-gradient(circle, color-mix(in srgb, var(--premium) 18%, transparent), transparent 68%)',
  pointerEvents: 'none',
  filter: 'blur(12px)',
};

const ambientHaloSecondaryStyle = {
  position: 'absolute',
  top: 220,
  left: '-4%',
  width: 280,
  height: 280,
  borderRadius: 999,
  background:
    'radial-gradient(circle, color-mix(in srgb, var(--accent) 14%, transparent), transparent 70%)',
  pointerEvents: 'none',
  filter: 'blur(10px)',
};
