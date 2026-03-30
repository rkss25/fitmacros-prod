import { memo, useMemo } from 'react';

import Card from '../../../../components/ui/Card';
import HelperTooltip, {
  PRODUCT_INLINE_HELPER_TOOLTIP_PROPS,
} from '../../../../components/ui/HelperTooltip';
import { SectionLoadingState } from '../../../../components/ui/SectionState';
import { formatValueWithUnit } from '../../../../lib/utils/format';
import { typography } from '../../../../styles/typography';

export default function CaloriesHeroCard({
  remainingCalories = 0,
  heroMetrics = [],
  actualKcal = 0,
  targetKcal = 0,
  loading = false,
}) {
  const adherencePercent = useMemo(() => {
    const safeTarget = Number(targetKcal || 0);

    if (safeTarget <= 0) {
      return 0;
    }

    const deviationRatio = Math.abs(Number(actualKcal || 0) - safeTarget) / safeTarget;
    return Math.max(0, Math.round(100 - deviationRatio * 100));
  }, [actualKcal, targetKcal]);

  const adherenceStatus = useMemo(() => {
    return getAdherenceStatus({
      current: actualKcal,
      target: targetKcal,
    });
  }, [actualKcal, targetKcal]);

  const metricStripItems = useMemo(() => {
    return heroMetrics.map((metric) => {
      if (metric.label === 'Progress') {
        return {
          label: 'Adherence',
          value: `${adherencePercent}%`,
          accent: adherenceStatus.color,
          isAdherence: true,
        };
      }

      return {
        label: metric.label,
        value: metric.value,
        accent: 'var(--text)',
        isAdherence: false,
      };
    });
  }, [adherencePercent, adherenceStatus.color, heroMetrics]);

  return (
    <Card variant="hero" style={summaryCardStyle}>
      <div style={summaryTopStyle}>
        <div style={summaryCopyStyle}>
          <div style={summaryLabelStyle}>CALORIES</div>
          <div style={summaryValueStyle}>
            {formatValueWithUnit(remainingCalories, 'kcal')}
          </div>
          <div style={summaryMetaStyle}>remaining</div>
        </div>

        <div style={metricStripStyle}>
          {metricStripItems.map((metric) => (
            <SummaryMetric
              key={metric.label}
              label={metric.label}
              value={metric.value}
              accent={metric.accent}
              isAdherence={metric.isAdherence}
            />
          ))}
        </div>
      </div>

      {loading ? <SectionLoadingState label="Refreshing today..." /> : null}
    </Card>
  );
}

const SummaryMetric = memo(function SummaryMetric({
  label,
  value,
  accent = 'var(--text)',
  isAdherence = false,
}) {
  return (
    <div style={summaryMetricStyle}>
      <div style={summaryMetricHeaderStyle}>
        <div style={summaryMetricLabelStyle}>{label}</div>

        {isAdherence ? (
          <div style={metricInfoWrapStyle}>
            <HelperTooltip
              ariaLabel="Adherence color guide"
              content={<AdherenceTooltipContent />}
              {...PRODUCT_INLINE_HELPER_TOOLTIP_PROPS}
              maxWidth={210}
            />
          </div>
        ) : null}
      </div>

      <div style={{ ...summaryMetricValueStyle, color: accent }}>{value}</div>
    </div>
  );
});

function AdherenceTooltipContent() {
  return (
    <div style={adherenceTooltipWrapStyle}>
      <AdherenceTooltipRow color="var(--text)" text="No target set" />
      <AdherenceTooltipRow
        color="var(--success, #22c55e)"
        text="Green: within 5% of target"
      />
      <AdherenceTooltipRow
        color="var(--warning, #eab308)"
        text="Yellow: within 10% of target"
      />
      <AdherenceTooltipRow
        color="var(--orange, #f97316)"
        text="Orange: within 20% of target"
      />
      <AdherenceTooltipRow
        color="var(--danger-strong, #dc2626)"
        text="Red: more than 20% off target"
      />
    </div>
  );
}

function AdherenceTooltipRow({ color, text }) {
  return (
    <div style={adherenceTooltipRowStyle}>
      <span
        style={{
          ...adherenceTooltipDotStyle,
          background: color,
        }}
      />
      <span style={adherenceTooltipTextStyle}>{text}</span>
    </div>
  );
}

function getAdherenceStatus({ current, target }) {
  const safeCurrent = Number(current || 0);
  const safeTarget = Number(target || 0);

  if (!safeTarget || safeTarget <= 0) {
    return {
      tone: 'neutral',
      color: 'var(--text)',
    };
  }

  const deviationRatio = Math.abs(safeCurrent - safeTarget) / safeTarget;

  if (deviationRatio <= 0.05) {
    return {
      tone: 'green',
      color: 'var(--success, #22c55e)',
    };
  }

  if (deviationRatio <= 0.1) {
    return {
      tone: 'yellow',
      color: 'var(--warning, #eab308)',
    };
  }

  if (deviationRatio <= 0.2) {
    return {
      tone: 'orange',
      color: 'var(--orange, #f97316)',
    };
  }

  return {
    tone: 'red',
    color: 'var(--danger-strong, #dc2626)',
  };
}

const summaryCardStyle = {
  display: 'grid',
  gap: 'var(--space-3)',
  minHeight: 174,
  height: '100%',
};

const summaryTopStyle = {
  display: 'grid',
  gap: 'var(--space-3)',
};

const summaryCopyStyle = {
  display: 'grid',
  gap: 2,
};

const summaryLabelStyle = {
  ...typography.miniCardLabel,
};

const summaryValueStyle = {
  fontSize: 'clamp(30px, 8vw, 42px)',
  lineHeight: 0.95,
  letterSpacing: '-0.04em',
  fontWeight: 700,
};

const summaryMetaStyle = {
  fontSize: 'var(--font-label)',
  color: 'var(--text-muted)',
};

const metricStripStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: 'var(--space-2)',
};

const summaryMetricStyle = {
  position: 'relative',
  display: 'grid',
  gap: 4,
  padding: '10px 10px',
  borderRadius: 'var(--radius-md)',
  background: 'color-mix(in srgb, var(--surface) 72%, transparent)',
};

const summaryMetricHeaderStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 4,
};

const summaryMetricLabelStyle = {
  ...typography.miniCardLabel,
};

const summaryMetricValueStyle = {
  ...typography.miniCardBody,
  fontWeight: 'var(--font-weight-medium)',
};

const metricInfoWrapStyle = {
  position: 'relative',
  display: 'inline-flex',
  alignItems: 'center',
};

const adherenceTooltipWrapStyle = {
  display: 'grid',
  gap: 6,
};

const adherenceTooltipRowStyle = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 7,
};

const adherenceTooltipDotStyle = {
  width: 8,
  height: 8,
  borderRadius: 999,
  flexShrink: 0,
  marginTop: 3,
};

const adherenceTooltipTextStyle = {
  fontSize: '11px',
  lineHeight: 1.3,
  color: 'var(--text-muted)',
};
