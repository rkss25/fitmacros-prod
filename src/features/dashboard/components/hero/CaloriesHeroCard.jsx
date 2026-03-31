import { memo, useCallback, useMemo, useState } from 'react';
import { Cell, Pie, PieChart, Sector } from 'recharts';

import Card from '../../../../components/ui/Card';
import { SectionLoadingState } from '../../../../components/ui/SectionState';
import {
  getCalorieTone,
  getHeroTitleIcon,
  HERO_DONUT_SIZE,
  heroCardStyles,
} from './heroCardPrimitives';

const CALORIES_COLOR = 'var(--calories-widget-accent, #f59e0b)';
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
        innerRadius={outerRadius + 4}
        outerRadius={outerRadius + 6}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        opacity={0.28}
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
        fill: 'color-mix(in srgb, var(--text) 10%, transparent)',
      },
    ];
  }, [actualKcal, targetKcal]);

  const footerItems = useMemo(() => {
    const heroMetricMap = new Map((heroMetrics || []).map((item) => [item.label, item]));

    return [
      {
        key: 'logged',
        label: 'Logged',
        value: loggedCalories,
        unit: 'kcal',
        color: CALORIES_COLOR,
      },
      {
        key: 'target',
        label: 'Target',
        value: roundedTarget,
        unit: 'kcal',
        color: 'var(--text)',
      },
      {
        key: 'adherence',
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
              cx={56}
              cy={56}
              innerRadius={35}
              outerRadius={47}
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
        </div>
      </div>

      <div style={footerGridStyle}>
        {footerItems.map((item) => (
          <FooterChip key={item.key} {...item} />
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
  fontSize: 'var(--type-size-label)',
  fontWeight: 'var(--font-weight-medium)',
  color: 'var(--text)',
  lineHeight: 1.15,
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
