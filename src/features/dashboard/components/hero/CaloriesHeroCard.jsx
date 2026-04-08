import { memo, useCallback, useMemo, useState } from 'react';
import { Cell, Pie, PieChart, Sector } from 'recharts';
import { Flame } from 'lucide-react';

import Card from '../../../../components/ui/Card';
import { SectionLoadingState } from '../../../../components/ui/SectionState';
import {
  computeStrictAdherencePercent,
  getCalorieTone,
  getHeroTitleIcon,
  getLoggingStreak,
  HERO_DONUT_CENTER,
  HERO_DONUT_SIZE,
  HERO_EMPTY_TRACK_COLOR,
  heroCardStyles,
} from './heroCardPrimitives';
import { DASHBOARD_CHART_COLORS } from '../../lib/chartTheme';

const CALORIES_COLOR = DASHBOARD_CHART_COLORS.calories;
const CaloriesTitleIcon = getHeroTitleIcon('Calories');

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
        innerRadius={outerRadius + 1}
        outerRadius={outerRadius + 3}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        opacity={0.22}
      />
    </g>
  );
};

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
  const streak = useMemo(() => getLoggingStreak(historyDays), [historyDays]);

  const adherencePercent = useMemo(
    () => computeStrictAdherencePercent(actualKcal, targetKcal),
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
      return [{ name: 'Logged', value: Math.max(safeActual, 1), fill: CALORIES_COLOR }];
    }

    if (safeActual > safeTarget) {
      return [
        { name: 'Target', value: safeTarget, fill: CALORIES_COLOR },
        { name: 'Over', value: safeActual - safeTarget, fill: 'var(--danger, #dc2626)' },
      ];
    }

    return [
      { name: 'Logged', value: Math.max(safeActual, 0.001), fill: CALORIES_COLOR },
      {
        name: 'Remaining',
        value: Math.max(safeTarget - safeActual, 0.001),
        fill: HERO_EMPTY_TRACK_COLOR,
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
        color: 'var(--text)',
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
              cx={HERO_DONUT_CENTER}
              cy={HERO_DONUT_CENTER}
              innerRadius={28}
              outerRadius={36}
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

          <div style={streakRowStyle}>
            <span style={streakIconWrapStyle}>
              <Flame size={11} strokeWidth={2} />
            </span>
            <span style={streakTextStyle}>{streak} day streak</span>
          </div>
        </div>
      </div>

      <div style={footerGridStyle}>
        {footerItems.map(({ key, ...item }) => (
          <FooterChip key={key} {...item} />
        ))}
      </div>

      {loading ? <SectionLoadingState label="Refreshing today..." /> : null}
    </Card>
  );
}

const FooterChip = memo(function FooterChip({ label, value, unit, color }) {
  return (
    <div style={footerChipStyle}>
      <span style={heroCardStyles.compactFooterLabel}>{label}</span>
      <div style={footerValueRowStyle}>
        <span style={{ ...heroCardStyles.compactFooterValue, color }}>{value}</span>
        <span style={heroCardStyles.compactFooterUnit}>{unit}</span>
      </div>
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
  fontSize: 'var(--type-size-heading-sm)',
  fontWeight: 'var(--font-weight-medium)',
  color: 'var(--text)',
  lineHeight: 1.1,
};

const streakRowStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  minWidth: 0,
};

const streakIconWrapStyle = {
  width: 14,
  height: 14,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: CALORIES_COLOR,
  lineHeight: 0,
  transform: 'translateY(-0.5px)',
};

const streakTextStyle = {
  fontSize: 'var(--type-size-caption)',
  lineHeight: 1.2,
  color: 'var(--text-muted)',
};

const footerGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: 'var(--space-2)',
};

const footerChipStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  padding: '8px 9px',
  borderRadius: 'var(--radius-md)',
  background: 'color-mix(in srgb, var(--text) 5%, transparent)',
  minWidth: 0,
};

const footerValueRowStyle = {
  display: 'flex',
  alignItems: 'baseline',
  gap: 4,
  minWidth: 0,
};
