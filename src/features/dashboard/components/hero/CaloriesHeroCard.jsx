import { memo, useCallback, useMemo, useState } from 'react';
import { Flame } from 'lucide-react';
import { Cell, Pie, PieChart, Sector } from 'recharts';

import Card from '../../../../components/ui/Card';
import { SectionLoadingState } from '../../../../components/ui/SectionState';
import {
  formatSignedCalories,
  getCalorieTone,
  HERO_CARD_ICON_SIZE,
  HERO_CARD_ICON_STROKE,
  heroCardStyles,
} from './heroCardPrimitives';

const CHART_SIZE = 120;
const CHART_CENTER = CHART_SIZE / 2;
const INNER_RADIUS = 35;
const OUTER_RADIUS = 45;
const CALORIES_ACCENT = '#FB923C';

const renderActiveShape = (props) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props;
  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={outerRadius + 4}
        outerRadius={outerRadius + 6}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        opacity={0.24}
      />
    </g>
  );
};

function getAdherencePercent(actual, target) {
  const safeActual = Number(actual || 0);
  const safeTarget = Number(target || 0);
  if (!safeTarget) return 0;
  const deviation = Math.abs(safeActual - safeTarget) / safeTarget;
  return Math.max(0, Math.round(100 - deviation * 100));
}

export default function CaloriesHeroCard({
  remainingCalories = 0,
  heroMetrics = [],
  actualKcal = 0,
  targetKcal = 0,
  loading = false,
  animationKey = 0,
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const onPieEnter = useCallback((_, index) => setActiveIndex(index), []);

  const loggedCalories = Math.round(Number(actualKcal || 0));
  const roundedTarget = Math.round(Number(targetKcal || 0));
  const roundedRemaining = Math.round(Number(remainingCalories || 0));
  const overBy = roundedRemaining < 0 ? Math.abs(roundedRemaining) : 0;
  const remainingValue = roundedRemaining >= 0 ? roundedRemaining : overBy;

  const adherencePercent = useMemo(
    () => getAdherencePercent(actualKcal, targetKcal),
    [actualKcal, targetKcal],
  );

  const tone = useMemo(
    () => getCalorieTone(actualKcal, targetKcal),
    [actualKcal, targetKcal],
  );

  const chartData = useMemo(() => {
    const safeActual = Number(actualKcal || 0);
    const safeTarget = Number(targetKcal || 0);

    if (!safeTarget) {
      return [{ name: 'Logged', value: Math.max(safeActual, 1), fill: CALORIES_ACCENT }];
    }

    if (safeActual > safeTarget) {
      return [
        { name: 'Target', value: safeTarget, fill: CALORIES_ACCENT },
        { name: 'Over', value: safeActual - safeTarget, fill: 'var(--danger, #dc2626)' },
      ];
    }

    return [
      { name: 'Logged', value: Math.max(safeActual, 0.001), fill: CALORIES_ACCENT },
      {
        name: 'Remaining',
        value: Math.max(safeTarget - safeActual, 0.001),
        fill: 'color-mix(in srgb, var(--text) 10%, transparent)',
      },
    ];
  }, [actualKcal, targetKcal]);

  const footerItems = useMemo(() => {
    const heroMetricMap = new Map((heroMetrics || []).map((item) => [item.label, item]));

    return [
      {
        itemKey: 'logged',
        label: 'Logged',
        value: loggedCalories,
        unit: 'kcal',
        color: CALORIES_ACCENT,
      },
      {
        itemKey: 'target',
        label: 'Target',
        value: roundedTarget,
        unit: 'kcal',
        color: 'var(--text)',
      },
      {
        itemKey: 'adherence',
        label: 'Adherence',
        value: heroMetricMap.get('Adherence')?.value ?? adherencePercent,
        unit: '%',
        color: tone.color,
      },
    ];
  }, [adherencePercent, heroMetrics, loggedCalories, roundedTarget, tone.color]);

  return (
    <Card variant="hero" style={cardStyle}>
      <div style={heroCardStyles.headerRow}>
        <div style={heroCardStyles.titleGroup}>
          <span style={{ ...heroCardStyles.titleIconWrap, color: CALORIES_ACCENT }}>
            <Flame size={HERO_CARD_ICON_SIZE} strokeWidth={HERO_CARD_ICON_STROKE} />
          </span>
          <div style={heroCardStyles.title}>Calories</div>
        </div>
        <div
          style={{
            ...heroCardStyles.tonePill,
            color: tone.color,
            background: tone.background,
          }}
        >
          {tone.label}
        </div>
      </div>

      <div style={bodyStyle}>
        <div style={chartWrapStyle}>
          <PieChart key={animationKey} width={CHART_SIZE} height={CHART_SIZE}>
            <Pie
              activeIndex={activeIndex}
              activeShape={renderActiveShape}
              data={chartData}
              cx={CHART_CENTER}
              cy={CHART_CENTER}
              innerRadius={INNER_RADIUS}
              outerRadius={OUTER_RADIUS}
              dataKey="value"
              onMouseEnter={onPieEnter}
              stroke="none"
              startAngle={90}
              endAngle={-270}
              isAnimationActive
              animationDuration={680}
              animationEasing="ease-out"
            >
              {chartData.map((entry, index) => (
                <Cell key={`${entry.name}-${index}`} fill={entry.fill} />
              ))}
            </Pie>
          </PieChart>
        </div>

        <div style={contentStyle}>
          <div style={primaryRowStyle}>
            <div style={heroCardStyles.primaryValue}>{remainingValue}</div>
            <div style={heroCardStyles.primaryUnit}>kcal</div>
          </div>

          <div style={statusLineStyle}>
            {roundedRemaining < 0 ? 'Over target' : 'Remaining today'}
          </div>

          <div style={supportLineStyle}>
            {roundedTarget > 0
              ? `${loggedCalories} of ${roundedTarget} kcal logged`
              : `${loggedCalories} kcal logged`}
          </div>

          <div style={{ ...heroCardStyles.helperText, color: tone.color }}>
            {formatSignedCalories(roundedRemaining)}
          </div>
        </div>
      </div>

      <div style={heroCardStyles.compactFooter}>
        {footerItems.map((item) => (
          <FooterChip
            key={item.itemKey}
            label={item.label}
            value={item.value}
            unit={item.unit}
            color={item.color}
          />
        ))}
      </div>

      {loading ? <SectionLoadingState label="Refreshing today..." /> : null}
    </Card>
  );
}

const FooterChip = memo(function FooterChip({ label, value, unit, color }) {
  return (
    <div style={heroCardStyles.compactFooterChip}>
      <span style={heroCardStyles.compactFooterLabel}>{label}</span>
      <span style={{ ...heroCardStyles.compactFooterValue, color }}>{value}</span>
      <span style={heroCardStyles.compactFooterUnit}>{unit}</span>
    </div>
  );
});

const cardStyle = {
  ...heroCardStyles.card,
};

const bodyStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--space-2)',
  flex: 1,
};

const chartWrapStyle = {
  flexShrink: 0,
  width: CHART_SIZE,
  height: CHART_SIZE,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const contentStyle = {
  flex: 1,
  minWidth: 0,
  display: 'flex',
  flexDirection: 'column',
  gap: 3,
};

const primaryRowStyle = {
  display: 'flex',
  alignItems: 'baseline',
  gap: 5,
  flexWrap: 'wrap',
};

const statusLineStyle = {
  fontSize: 'var(--type-size-label)',
  fontWeight: 'var(--font-weight-medium)',
  color: 'var(--text)',
  lineHeight: 1.15,
};

const supportLineStyle = {
  fontSize: 'var(--type-size-caption)',
  fontWeight: 'var(--font-weight-regular)',
  color: 'var(--text-muted)',
  lineHeight: 1.35,
};
