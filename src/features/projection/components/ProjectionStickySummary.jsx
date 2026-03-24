import {
  ArrowRight,
  Scale,
  TrendingDown,
  TrendingUp,
  Waves,
} from 'lucide-react';

import Button from '../../../components/ui/Button';
import { compactSecondaryButtonStyle } from '../../../components/ui/sharedButtonStyles';

export default function ProjectionStickySummary({
  scenario,
  referenceMetrics,
  metrics,
  targetDatePlan,
  onOpenDetailedReport,
}) {
  const weeklyIcon =
    scenario.goal === 'gain'
      ? TrendingUp
      : scenario.goal === 'maintain'
      ? Waves
      : TrendingDown;

  const planningSummary =
    scenario.planningMode === 'targetDate'
      ? targetDatePlan?.realismLabel || 'Target date'
      : `${referenceMetrics.horizonWeeks} weeks`;

  const projectionLabel =
    scenario.planningMode === 'targetDate' ? 'Projected' : 'At horizon';

  const summaryItems = [
    {
      key: 'weekly',
      icon: weeklyIcon,
      label: 'Weekly',
      value: `${formatSigned(metrics.expectedWeeklyChange)} kg/wk`,
    },
    {
      key: 'projection',
      icon: Scale,
      label: projectionLabel,
      value: `${metrics.projectedWeightAtHorizon} kg`,
    },
    {
      key: 'goal-gap',
      icon: ArrowRight,
      label: 'Goal gap',
      value: `${metrics.distanceFromGoal} kg`,
    },
  ];

  return (
    <div style={stickyWrapStyle}>
      <div style={stickyBarStyle}>
        <div style={copyColumnStyle}>
          <div style={eyebrowStyle}>Simulator</div>
          <div style={titleRowStyle}>
            <div style={titleStyle}>Nutrition target simulator</div>
            <div style={contextStyle}>
              {referenceMetrics.currentWeightKg} kg
              <ArrowRight size={11} strokeWidth={2.2} />
              {referenceMetrics.targetWeightKg} kg
              <span style={dividerDotStyle}>·</span>
              {planningSummary}
            </div>
          </div>
        </div>

        <Button
          variant="secondary"
          onClick={onOpenDetailedReport}
          style={detailButtonStyle}
        >
          Report
        </Button>
      </div>

      <div style={summaryGridStyle}>
        {summaryItems.map((item) => (
          <SummaryStat key={item.key} {...item} />
        ))}
      </div>
    </div>
  );
}

function SummaryStat({ icon: Icon, label, value }) {
  return (
    <div style={summaryStatStyle}>
      <div style={summaryStatLabelRowStyle}>
        {Icon ? (
          <span style={summaryIconStyle}>
            <Icon size={11} strokeWidth={2.1} />
          </span>
        ) : null}
        <span style={summaryLabelStyle}>{label}</span>
      </div>
      <div style={summaryValueStyle}>{value}</div>
    </div>
  );
}

function formatSigned(value) {
  const number = roundDisplay(value, 2);
  return `${number > 0 ? '+' : ''}${number}`;
}

function roundDisplay(value, decimals = 0) {
  const factor = 10 ** decimals;
  return Math.round(Number(value || 0) * factor) / factor;
}

const stickyWrapStyle = {
  position: 'sticky',
  top: 0,
  zIndex: 8,
  display: 'grid',
  gap: 8,
  padding: '0 0 8px',
  background:
    'linear-gradient(180deg, color-mix(in srgb, var(--bg) 97%, transparent) 0%, color-mix(in srgb, var(--bg) 94%, transparent) 82%, transparent 100%)',
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
};

const stickyBarStyle = {
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: 10,
};

const copyColumnStyle = {
  display: 'grid',
  gap: 3,
  minWidth: 0,
  flex: 1,
};

const eyebrowStyle = {
  fontSize: '10px',
  fontWeight: 700,
  lineHeight: 1.2,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  color: 'var(--text-soft)',
};

const titleRowStyle = {
  display: 'grid',
  gap: 2,
};

const titleStyle = {
  fontSize: '14px',
  fontWeight: 700,
  lineHeight: 1.2,
  color: 'var(--text)',
};

const contextStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 5,
  flexWrap: 'wrap',
  fontSize: '11px',
  lineHeight: 1.3,
  color: 'var(--text-muted)',
};

const dividerDotStyle = {
  color: 'var(--text-soft)',
};

const detailButtonStyle = {
  ...compactSecondaryButtonStyle,
  flexShrink: 0,
};

const summaryGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(108px, 1fr))',
  gap: 8,
};

const summaryStatStyle = {
  display: 'grid',
  gap: 4,
  padding: '9px 10px',
  borderRadius: 'var(--radius-lg)',
  border: '1px solid var(--divider)',
  background: 'color-mix(in srgb, var(--surface) 96%, transparent)',
  minWidth: 0,
};

const summaryStatLabelRowStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 5,
  minWidth: 0,
};

const summaryIconStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: 'var(--text-soft)',
  flexShrink: 0,
};

const summaryLabelStyle = {
  fontSize: '10px',
  fontWeight: 700,
  lineHeight: 1.2,
  textTransform: 'uppercase',
  letterSpacing: '0.04em',
  color: 'var(--text-soft)',
};

const summaryValueStyle = {
  fontSize: '13px',
  fontWeight: 800,
  lineHeight: 1.2,
  color: 'var(--text)',
};

// FILE: /src/features/projection/components/ProjectionStickySummary.jsx
