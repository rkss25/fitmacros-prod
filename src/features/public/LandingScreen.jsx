import {
  ArrowRight,
  Brain,
  Clock3,
  History,
  Layers3,
  RefreshCcw,
  Sparkles,
  Target,
  Wand2,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { createTextStyle } from '../../styles/typography';
import { analyticsEvents } from '../../lib/observability/eventCatalog';
import useScreenViewEvent from '../../lib/hooks/useScreenViewEvent';

const LANDING_VIEW_PAYLOAD = Object.freeze({ pathname: '/' });


const heroStats = [
  {
    label: 'Daily rhythm',
    value: 'Fast logging',
    detail: 'Built for repeat meals and faster check-ins.',
  },
  {
    label: 'Signal',
    value: 'Readable trends',
    detail: 'Consistency, balance, and direction without dashboard bloat.',
  },
  {
    label: 'Experience',
    value: 'Calm by design',
    detail: 'Beginner-friendly, but still useful for serious trackers.',
  },
  {
    label: 'Flexibility',
    value: 'Adjustments allowed',
    detail: 'Targets can move deliberately when the plan needs to change.',
  },
];

const productPillars = [
  {
    title: 'Daily rhythm',
    description:
      'Today is tuned for repeat use, so calories, protein, carbs, and fat stay quick to read and quick to log.',
    icon: Clock3,
    accent: 'Fast daily logging',
  },
  {
    title: 'Signal',
    description:
      'Insights surfaces trend direction, consistency, and macro balance without turning progress into noise.',
    icon: Sparkles,
    accent: 'Clear pattern reading',
  },
  {
    title: 'Repeatability',
    description:
      'Templates, reusable structure, and auto-log support make familiar meals efficient instead of repetitive.',
    icon: Layers3,
    accent: 'Built for routines',
  },
  {
    title: 'Experience',
    description:
      'The product stays compact, teachable, and focused so beginners can learn quickly and serious trackers can move fast.',
    icon: Brain,
    accent: 'Product-native flow',
  },
];

const capabilityRows = [
  {
    title: 'Adjustments',
    description:
      'Make controlled calorie updates when your routine changes without losing the plan you were following.',
    icon: RefreshCcw,
  },
  {
    title: 'Simulator',
    description:
      'Preview what a target may feel like before committing so users can adjust deliberately.',
    icon: Target,
  },
  {
    title: 'History',
    description:
      'Review entries, patterns, and edits with a clearer archive of what actually happened over time.',
    icon: History,
  },
  {
    title: 'Auto-log',
    description:
      'Reduce repeat effort when your meals stay familiar and your routine needs less friction.',
    icon: Wand2,
  },
];

const onboardingPoints = [
  'Beginners learn what targets mean before daily use begins.',
  'Templates and repeat flows make logging faster after setup.',
  'Insights and history help users see whether the plan is actually holding.',
];

const howItWorks = [
  {
    step: '01',
    title: 'Learn the setup',
    description:
      'Onboarding explains the basics so targets and macro numbers feel understandable from day one.',
  },
  {
    step: '02',
    title: 'Set targets',
    description:
      'Start with calorie and macro goals that match the routine you are trying to hold.',
  },
  {
    step: '03',
    title: 'Log with repeatability',
    description:
      'Use daily logging, templates, and auto-log support to keep familiar meals efficient.',
  },
  {
    step: '04',
    title: 'Use the simulator',
    description:
      'Model how a different target may feel before you commit, so changes are tested more deliberately.',
  },
  {
    step: '05',
    title: 'Adjust deliberately',
    description:
      'Use adjustments to refine the plan when the routine changes instead of guessing your next move.',
  },
  {
    step: '06',
    title: 'Read the signal',
    description:
      'Open history and insights to review adherence, balance, and trend direction over time.',
  },
];

const trendPreviewData = [
  { day: 'Mon', target: 2100, actual: 2040 },
  { day: 'Tue', target: 2100, actual: 2110 },
  { day: 'Wed', target: 2100, actual: 2085 },
  { day: 'Thu', target: 2100, actual: 2150 },
  { day: 'Fri', target: 2100, actual: 2070 },
  { day: 'Sat', target: 2100, actual: 2135 },
  { day: 'Sun', target: 2100, actual: 2095 },
];

const macroSignalData = [
  { day: 'Mon', protein: 158, carbs: 182, fat: 58 },
  { day: 'Tue', protein: 166, carbs: 205, fat: 61 },
  { day: 'Wed', protein: 162, carbs: 194, fat: 59 },
  { day: 'Thu', protein: 171, carbs: 214, fat: 63 },
  { day: 'Fri', protein: 160, carbs: 188, fat: 57 },
  { day: 'Sat', protein: 168, carbs: 209, fat: 64 },
  { day: 'Sun', protein: 164, carbs: 201, fat: 60 },
];

const consistencyData = [
  { week: 'W1', score: 74 },
  { week: 'W2', score: 82 },
  { week: 'W3', score: 86 },
  { week: 'W4', score: 91 },
];

const trackingProfileData = [
  { metric: 'Consistency', value: 88 },
  { metric: 'Balance', value: 84 },
  { metric: 'Protein', value: 90 },
  { metric: 'Repeatability', value: 86 },
  { metric: 'History', value: 79 },
  { metric: 'Adjustments', value: 83 },
];

export default function LandingScreen({ onNavigateToLogin }) {
  useScreenViewEvent({
    eventName: analyticsEvents.landingViewed,
    payload: LANDING_VIEW_PAYLOAD,
    dedupeKey: '/',
  });

  return (
    <div style={pageStyle}>
      <section style={heroSectionStyle}>
        <div style={heroGridStyle}>
          <div style={heroCopyStyle}>
            <div style={eyebrowPillStyle}>Macro and calorie tracking, minus the clutter</div>
            <h1 style={heroTitleStyle}>
              fitmacros helps beginners learn tracking and helps serious trackers keep it repeatable.
            </h1>
            <p style={heroDescriptionStyle}>
              The product is built around daily rhythm, readable signal, repeatable logging, deliberate adjustments,
              simulator planning, history review, auto-log support, and onboarding that actually teaches how tracking works.
            </p>

            <div style={heroActionRowStyle}>
              <Button onClick={onNavigateToLogin} style={primaryButtonStyle}>
                Start tracking
                <ArrowRight size={15} strokeWidth={2.3} aria-hidden="true" />
              </Button>
              <Button
                variant="secondary"
                onClick={() => document.getElementById('landing-previews')?.scrollIntoView({ behavior: 'smooth' })}
                style={secondaryButtonStyle}
              >
                See product signal
              </Button>
            </div>

            <div style={heroStatsGridStyle}>
              {heroStats.map((item) => (
                <Card key={item.label} variant="subtle" padding="var(--space-3)" style={heroStatCardStyle}>
                  <div style={statLabelStyle}>{item.label}</div>
                  <div style={statValueStyle}>{item.value}</div>
                  <p style={statBodyStyle}>{item.detail}</p>
                </Card>
              ))}
            </div>
          </div>

          <Card variant="hero" padding="var(--space-3)" style={heroPreviewCardStyle}>
            <div style={previewHeaderStyle}>
              <div>
                <div style={sectionEyebrowStyle}>Signal</div>
                <h2 style={previewTitleStyle}>See the patterns that make tracking easier to trust and easier to repeat.</h2>
              </div>
              <span style={signalPillStyle}>Compact previews</span>
            </div>

            <div id="landing-previews" style={previewGridStyle}>
              <PreviewChartCard
                title="Trend signal"
                description="A compact target-versus-actual preview that helps users read direction without extra noise."
              >
                <TrendPreviewChart />
              </PreviewChartCard>

              <PreviewChartCard
                title="Macro balance"
                description="A stacked weekly view of protein, carbs, and fat so balance stays readable at a glance."
              >
                <MacroSignalChart />
              </PreviewChartCard>

              <PreviewChartCard
                title="Consistency"
                description="A small progress view that makes repeatability and momentum easy to understand."
              >
                <ConsistencyChart />
              </PreviewChartCard>

              <PreviewChartCard
                title="Tracking profile"
                description="A quick weekly profile showing how balance, repeatability, and adjustments are holding together."
              >
                <TrackingProfileChart />
              </PreviewChartCard>
            </div>
          </Card>
        </div>
      </section>

      <section style={sectionStyle}>
        <SectionHeader
          eyebrow="Why us"
          title="Built for people who want less friction, clearer feedback, and a tracking system they can actually stay with."
          description="fitmacros keeps the daily workflow fast, teaches beginners clearly, and gives serious trackers better signal without dashboard clutter."
        />
        <div style={pillarGridStyle}>
          {productPillars.map(({ accent, description, icon: Icon, title }) => (
            <Card key={title} padding="var(--space-3)" style={pillarCardStyle}>
              <div style={featureTitleRowStyle}>
                <div style={featureIconWrapStyle}>
                  <Icon size={16} strokeWidth={2.2} aria-hidden="true" />
                </div>
                <div style={featureTitleStackStyle}>
                  <div style={miniPillStyle}>{accent}</div>
                  <h3 style={cardTitleStyle}>{title}</h3>
                </div>
              </div>
              <p style={cardBodyStyle}>{description}</p>
            </Card>
          ))}
        </div>
      </section>

      <section style={sectionStyle}>
        <div style={capabilityShellStyle}>
          <div style={capabilityIntroStyle}>
            <SectionHeader
              eyebrow="Capabilities"
              title="Made for the full tracking loop, not just logging one meal at a time."
              description="fitmacros covers the daily workflow, the learning loop, and the plan-adjustment loop in one cleaner system."
            />
            <Card variant="subtle" padding="var(--space-3)" style={teachingCardStyle}>
              <div style={teachingRowStyle}>
                <Zap size={16} strokeWidth={2.2} aria-hidden="true" />
                <div style={teachingContentStyle}>
                  <h3 style={cardTitleStyle}>Onboarding that teaches</h3>
                  <p style={cardBodyStyle}>
                    Beginners are not dropped into raw numbers. The onboarding flow explains what targets are,
                    how tracking works, and what consistency looks like before the habit begins.
                  </p>
                </div>
              </div>
              <ul style={teachingListStyle}>
                {onboardingPoints.map((point) => (
                  <li key={point} style={teachingListItemStyle}>{point}</li>
                ))}
              </ul>
            </Card>
          </div>

          <div style={capabilityGridStyle}>
            {capabilityRows.map(({ description, icon: Icon, title }) => (
              <Card key={title} variant="subtle" padding="var(--space-3)" style={capabilityCardStyle}>
                <div style={capabilityHeaderStyle}>
                  <div style={featureIconWrapStyle}>
                    <Icon size={15} strokeWidth={2.2} aria-hidden="true" />
                  </div>
                  <h3 style={cardTitleStyle}>{title}</h3>
                </div>
                <p style={cardBodyStyle}>{description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section style={sectionStyle}>
        <SectionHeader
          eyebrow="How it works"
          title="A clearer beginner-to-repeat-use flow."
          description="fitmacros starts by teaching the setup, then stays compact once the routine is in motion."
        />
        <div className="landing-how-grid" style={howGridStyle}>
          {howItWorks.map((item) => (
            <Card key={item.step} padding="var(--space-3)" className="landing-how-card" style={stepCardStyle}>
              <div style={stepNumberCornerStyle}>{item.step}</div>
              <div style={stepContentStyle}>
                <h3 style={cardTitleStyle}>{item.title}</h3>
                <p style={cardBodyStyle}>{item.description}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section style={ctaSectionStyle}>
        <Card variant="hero" padding="var(--space-4)" style={ctaCardStyle}>
          <div style={ctaCopyStyle}>
            <div style={sectionEyebrowStyle}>Ready to start</div>
            <h2 style={ctaTitleStyle}>Start with a calmer entry, then move straight into a tracking flow built to stay useful.</h2>
            <p style={ctaDescriptionStyle}>
              Learn the basics, set targets with clarity, log faster, and keep reading the signal as your routine evolves.
            </p>
          </div>
          <div style={ctaActionsStyle}>
            <Button onClick={onNavigateToLogin} style={primaryButtonStyle}>Sign in with Google</Button>
            <Button
              variant="secondary"
              onClick={() => document.getElementById('landing-previews')?.scrollIntoView({ behavior: 'smooth' })}
              style={secondaryButtonStyle}
            >
              Review previews
            </Button>
          </div>
        </Card>
      </section>
      <style>{landingResponsiveCss}</style>
    </div>
  );
}

function SectionHeader({ eyebrow, title, description }) {
  return (
    <div style={sectionHeaderStyle}>
      <div style={sectionEyebrowStyle}>{eyebrow}</div>
      <h2 style={sectionTitleStyle}>{title}</h2>
      <p style={sectionDescriptionStyle}>{description}</p>
    </div>
  );
}

function PreviewChartCard({ title, description, children }) {
  return (
    <Card variant="subtle" padding="var(--space-3)" style={chartCardStyle}>
      <div style={chartCardHeaderStyle}>
        <h3 style={chartCardTitleStyle}>{title}</h3>
        <p style={chartCardBodyStyle}>{description}</p>
      </div>
      <div style={chartViewportStyle}>{children}</div>
    </Card>
  );
}

function TrendPreviewChart() {
  return (
    <LineChart responsive style={responsiveChartStyle} data={trendPreviewData} margin={chartMargin}>
        <CartesianGrid stroke="var(--divider)" vertical={false} />
        <XAxis dataKey="day" tickLine={false} axisLine={false} tick={axisTickStyle} />
        <YAxis hide domain={[1950, 2200]} />
        <Tooltip content={<CompactTooltip suffix=" kcal" />} cursor={{ stroke: 'var(--border-strong)', strokeDasharray: '3 3' }} />
        <Line type="monotone" dataKey="target" stroke="var(--text-muted)" strokeWidth={2} dot={false} activeDot={false} />
        <Line type="monotone" dataKey="actual" stroke="var(--accent)" strokeWidth={2.4} dot={false} />
      </LineChart>
  );
}

function MacroSignalChart() {
  return (
    <AreaChart responsive style={responsiveChartStyle} data={macroSignalData} margin={chartMargin}>
        <CartesianGrid stroke="var(--divider)" vertical={false} />
        <XAxis dataKey="day" tickLine={false} axisLine={false} tick={axisTickStyle} />
        <YAxis hide />
        <Tooltip content={<CompactTooltip suffix=" g" />} cursor={{ stroke: 'var(--border-strong)', strokeDasharray: '3 3' }} />
        <Area type="monotone" dataKey="protein" stackId="1" stroke="var(--macro-protein)" fill="var(--macro-protein)" fillOpacity={0.78} />
        <Area type="monotone" dataKey="carbs" stackId="1" stroke="var(--macro-carbs)" fill="var(--macro-carbs)" fillOpacity={0.72} />
        <Area type="monotone" dataKey="fat" stackId="1" stroke="var(--macro-fat)" fill="var(--macro-fat)" fillOpacity={0.72} />
      </AreaChart>
  );
}

function ConsistencyChart() {
  return (
    <AreaChart responsive style={responsiveChartStyle} data={consistencyData} margin={chartMargin}>
        <defs>
          <linearGradient id="consistencyFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.34} />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="var(--divider)" vertical={false} />
        <XAxis dataKey="week" tickLine={false} axisLine={false} tick={axisTickStyle} />
        <YAxis hide domain={[60, 100]} />
        <Tooltip content={<CompactTooltip suffix=" score" />} cursor={{ stroke: 'var(--border-strong)', strokeDasharray: '3 3' }} />
        <Area type="monotone" dataKey="score" stroke="var(--accent)" strokeWidth={2.4} fill="url(#consistencyFill)" />
      </AreaChart>
  );
}

function TrackingProfileChart() {
  return (
    <RadarChart responsive style={responsiveChartStyle} data={trackingProfileData} outerRadius="70%" margin={radarChartMargin}>
        <PolarGrid stroke="var(--divider)" />
        <PolarAngleAxis dataKey="metric" tick={radarAxisTickStyle} />
        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
        <Tooltip content={<CompactTooltip suffix=" / 100" labelKey="metric" />} />
        <Radar
          name="Tracking profile"
          dataKey="value"
          stroke="var(--accent)"
          fill="var(--accent)"
          fillOpacity={0.24}
          strokeWidth={2}
        />
      </RadarChart>
  );
}

function CompactTooltip({ active, label, payload, suffix = '', labelKey = null }) {
  if (!active || !payload?.length) {
    return null;
  }

  const resolvedLabel = labelKey ? payload[0]?.payload?.[labelKey] ?? label : label;

  return (
    <div style={tooltipStyle}>
      <div style={tooltipLabelStyle}>{resolvedLabel}</div>
      {payload.map((entry) => (
        <div key={`${entry.name}-${entry.dataKey}`} style={tooltipRowStyle}>
          <span>{entry.name}</span>
          <strong>{entry.value}{suffix}</strong>
        </div>
      ))}
    </div>
  );
}

const pageStyle = {
  display: 'grid',
  gap: 'var(--space-4)',
};

const heroSectionStyle = {
  paddingTop: 'var(--space-2)',
};

const heroGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))',
  gap: 'var(--space-3)',
  alignItems: 'stretch',
};

const heroCopyStyle = {
  display: 'grid',
  gap: 'var(--space-3)',
  alignContent: 'start',
};

const eyebrowPillStyle = {
  ...createTextStyle('badgeCompact'),
  display: 'inline-flex',
  alignItems: 'center',
  justifySelf: 'flex-start',
  padding: 'var(--space-2) var(--space-3)',
  borderRadius: '999px',
  border: '1px solid var(--border)',
  background: 'color-mix(in srgb, var(--surface) 88%, transparent)',
};

const heroTitleStyle = createTextStyle('pageTitle', {
  margin: 0,
  maxWidth: '24ch',
});

const heroDescriptionStyle = createTextStyle('pageDescription', {
  margin: 0,
  maxWidth: '64ch',
});

const heroActionRowStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 'var(--space-2)',
};

const primaryButtonStyle = {
  minHeight: '44px',
  paddingInline: 'var(--space-4)',
};

const secondaryButtonStyle = {
  minHeight: '44px',
  paddingInline: 'var(--space-4)',
};

const heroStatsGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
  gap: 'var(--space-2)',
};

const heroStatCardStyle = {
  display: 'grid',
  gap: 'var(--space-1)',
};

const statLabelStyle = createTextStyle('miniCardLabel', {
  margin: 0,
});

const statValueStyle = createTextStyle('bodyStrong', {
  margin: 0,
});

const statBodyStyle = createTextStyle('helperSoft', {
  margin: 0,
});

const heroPreviewCardStyle = {
  display: 'grid',
  gap: 'var(--space-3)',
  minWidth: 0,
};

const previewHeaderStyle = {
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: 'var(--space-2)',
  flexWrap: 'wrap',
};

const previewTitleStyle = createTextStyle('sectionTitle', {
  margin: 'var(--space-1) 0 0',
  maxWidth: '34ch',
});

const signalPillStyle = {
  ...createTextStyle('miniCardLabel'),
  padding: 'var(--space-2) var(--space-3)',
  borderRadius: '999px',
  border: '1px solid var(--border)',
  background: 'color-mix(in srgb, var(--accent) 8%, var(--surface))',
};

const previewGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
  gap: 'var(--space-2)',
};

const sectionStyle = {
  display: 'grid',
  gap: 'var(--space-3)',
};

const sectionHeaderStyle = {
  display: 'grid',
  gap: 'var(--space-1)',
  maxWidth: '64ch',
};

const sectionEyebrowStyle = createTextStyle('pageEyebrow', {
  margin: 0,
});

const sectionTitleStyle = createTextStyle('sectionTitle', {
  margin: 0,
});

const sectionDescriptionStyle = createTextStyle('cardBody', {
  margin: 0,
});

const pillarGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
  gap: 'var(--space-2)',
};

const pillarCardStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

const featureTitleRowStyle = {
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr)',
  gap: 'var(--space-2)',
  alignItems: 'center',
};

const featureTitleStackStyle = {
  display: 'grid',
  gap: '2px',
};

const featureIconWrapStyle = {
  width: '36px',
  height: '36px',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--border)',
  background: 'color-mix(in srgb, var(--surface) 86%, transparent)',
  color: 'var(--text)',
};

const miniPillStyle = {
  ...createTextStyle('miniCardLabel'),
  margin: 0,
};

const cardTitleStyle = createTextStyle('cardTitle', {
  margin: 0,
});

const cardBodyStyle = createTextStyle('cardBody', {
  margin: 0,
});

const capabilityShellStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))',
  gap: 'var(--space-3)',
  alignItems: 'start',
};

const capabilityIntroStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

const teachingCardStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

const teachingRowStyle = {
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr)',
  gap: 'var(--space-2)',
  alignItems: 'start',
};

const teachingContentStyle = {
  display: 'grid',
  gap: 'var(--space-1)',
};

const teachingListStyle = {
  margin: 0,
  paddingInlineStart: 'var(--space-4)',
  display: 'grid',
  gap: 'var(--space-1)',
};

const teachingListItemStyle = createTextStyle('helperSoft');

const capabilityGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
  gap: 'var(--space-2)',
};

const capabilityCardStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

const capabilityHeaderStyle = {
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr)',
  gap: 'var(--space-2)',
  alignItems: 'center',
};

const howGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 'var(--space-2)',
};

const stepCardStyle = {
  position: 'relative',
  display: 'grid',
  minHeight: '132px',
  alignContent: 'start',
};

const stepContentStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
  paddingTop: 'var(--space-4)',
};

const stepNumberCornerStyle = {
  ...createTextStyle('miniCardLabel', {
    margin: 0,
  }),
  position: 'absolute',
  top: 'var(--space-3)',
  left: 'var(--space-3)',
};

const landingResponsiveCss = `
  .landing-how-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (min-width: 768px) {
    .landing-how-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
`;

const ctaSectionStyle = {
  paddingBottom: 'var(--space-2)',
};

const ctaCardStyle = {
  display: 'grid',
  gap: 'var(--space-3)',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))',
  alignItems: 'center',
};

const ctaCopyStyle = {
  display: 'grid',
  gap: 'var(--space-1)',
};

const ctaTitleStyle = createTextStyle('sectionTitle', {
  margin: 0,
  maxWidth: '30ch',
});

const ctaDescriptionStyle = createTextStyle('cardBody', {
  margin: 0,
  maxWidth: '58ch',
});

const ctaActionsStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 'var(--space-2)',
  justifyContent: 'flex-end',
};

const chartCardStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
  minWidth: 0,
};

const chartCardHeaderStyle = {
  display: 'grid',
  gap: 'var(--space-1)',
};

const chartCardTitleStyle = createTextStyle('cardTitle', {
  margin: 0,
});

const chartCardBodyStyle = createTextStyle('helperSoft', {
  margin: 0,
});

const chartViewportStyle = {
  width: '100%',
  minWidth: 0,
  height: '152px',
};

const responsiveChartStyle = {
  width: '100%',
  height: '100%',
  minWidth: 0,
  minHeight: 0,
};

const chartMargin = {
  top: 8,
  right: 8,
  bottom: 0,
  left: 0,
};

const radarChartMargin = {
  top: 8,
  right: 18,
  bottom: 8,
  left: 18,
};

const axisTickStyle = {
  fill: 'var(--text-muted)',
  fontSize: 11,
};

const radarAxisTickStyle = {
  fill: 'var(--text-muted)',
  fontSize: 11,
};

const tooltipStyle = {
  border: '1px solid var(--border)',
  background: 'color-mix(in srgb, var(--surface-elevated) 94%, transparent)',
  borderRadius: 'var(--radius-md)',
  boxShadow: 'var(--shadow-sm)',
  padding: 'var(--space-2) var(--space-3)',
  minWidth: '120px',
  display: 'grid',
  gap: 'var(--space-1)',
};

const tooltipLabelStyle = createTextStyle('miniCardLabel', {
  margin: 0,
});

const tooltipRowStyle = {
  ...createTextStyle('helperSoft'),
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 'var(--space-2)',
};
