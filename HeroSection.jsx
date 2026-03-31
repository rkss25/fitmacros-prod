import { memo, useCallback, useMemo, useState } from 'react';
import { Cell, Pie, PieChart, Sector } from 'recharts';

import Card from '../../../../components/ui/Card';
import { SectionLoadingState } from '../../../../components/ui/SectionState';
import {
  getCalorieTone,
  getHeroTitleIcon,
  getLoggingStreak,
  HERO_CALORIES_ACCENT,
  HERO_DONUT_SIZE,
  heroCardStyles,
} from './heroCardPrimitives';

const CaloriesTitleIcon = getHeroTitleIcon('Calories');
const DONUT_CENTER = HERO_DONUT_SIZE / 2;
const INNER_RADIUS = 37;
const OUTER_RADIUS = 48;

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
        innerRadius={outerRadius + 2}
        outerRadius={outerRadius + 4}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        opacity={0.22}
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
  historyDays = [],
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

  const streakDays = useMemo(() => getLoggingStreak(historyDays), [historyDays]);

  const chartData = useMemo(() => {
    const safeActual = Number(actualKcal || 0);
    const safeTarget = Number(targetKcal || 0);

    if (!safeTarget) {
      return [{ name: 'Logged', value: Math.max(safeActual, 1), fill: HERO_CALORIES_ACCENT }];
    }

    if (safeActual > safeTarget) {
      return [
        { name: 'Target', value: safeTarget, fill: HERO_CALORIES_ACCENT },
        { name: 'Over', value: safeActual - safeTarget, fill: 'var(--danger, #dc2626)' },
      ];
    }

    return [
      { name: 'Logged', value: Math.max(safeActual, 0.001), fill: HERO_CALORIES_ACCENT },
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
        key: 'logged',
        label: 'LOGGED',
        value: loggedCalories,
        unit: 'kcal',
        color: HERO_CALORIES_ACCENT,
      },
      {
        key: 'target',
        label: 'TARGET',
        value: roundedTarget,
        unit: 'kcal',
        color: 'var(--text)',
      },
      {
        key: 'adherence',
        label: 'ADHERENCE',
        value: heroMetricMap.get('Adherence')?.value ?? adherencePercent,
        unit: '%',
        color: tone.color,
      },
    ];
  }, [adherencePercent, heroMetrics, loggedCalories, roundedTarget, tone.color]);

  return (
    <Card variant="hero" style={cardStyle}>
      <div style={heroCardStyles.headerRow}>
        <div style={heroCardStyles.titleRow}>
          <span style={heroCardStyles.titleIcon}>
            <CaloriesTitleIcon size={11} strokeWidth={2} />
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
          <PieChart key={animationKey} width={HERO_DONUT_SIZE} height={HERO_DONUT_SIZE}>
            <Pie
              activeIndex={activeIndex}
              activeShape={renderActiveShape}
              data={chartData}
              cx={DONUT_CENTER}
              cy={DONUT_CENTER}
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
            {roundedRemaining < 0 ? 'Over target' : 'Remaining'}
          </div>

          <div style={streakLineStyle}>
            {streakDays > 0 ? `${streakDays}-day streak` : 'Start a streak today'}
          </div>
        </div>
      </div>

      <div style={heroCardStyles.metricGrid}>
        {footerItems.map((item) => (
          <MetricCard key={item.key} {...item} />
        ))}
      </div>

      {loading ? <SectionLoadingState label="Refreshing today..." /> : null}
    </Card>
  );
}

const MetricCard = memo(function MetricCard({ label, value, unit, color }) {
  return (
    <div style={heroCardStyles.metricCard}>
      <span style={heroCardStyles.metricLabel}>{label}</span>
      <span style={heroCardStyles.metricValueRow}>
        <span style={{ ...heroCardStyles.metricValue, color }}>{value}</span>
        <span style={heroCardStyles.metricUnit}>{unit}</span>
      </span>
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
  minHeight: 0,
};

const chartWrapStyle = {
  flexShrink: 0,
  width: HERO_DONUT_SIZE,
  height: HERO_DONUT_SIZE,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const contentStyle = {
  flex: 1,
  minWidth: 0,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  gap: 4,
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

const streakLineStyle = {
  fontSize: 'var(--type-size-caption)',
  fontWeight: 'var(--font-weight-medium)',
  color: 'var(--text-muted)',
  lineHeight: 1.25,
};
