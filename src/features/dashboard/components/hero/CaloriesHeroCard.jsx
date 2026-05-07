import { memo, useCallback, useMemo, useState } from 'react';
import { Cell, Pie, PieChart, Sector } from 'recharts';
import { Flame } from 'lucide-react';

import Card from '../../../../components/ui/Card';
import {
  computeStrictAdherencePercent,
  getCalorieTone,
  getHeroTitleIcon,
  getLoggingStreak,
  HERO_DONUT_CENTER,
  HERO_DONUT_SIZE,
  HERO_EMPTY_TRACK_COLOR,
} from './heroCardPrimitives';
import { DASHBOARD_CHART_COLORS } from '../../lib/chartTheme';
import styles from './DashboardHeroCards.module.css';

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
        { name: 'Target', value: safeTarget, fill: CALORIES_COLOR, opacity: 0.38 },
        { name: 'Over', value: safeActual - safeTarget, fill: CALORIES_COLOR, opacity: 1 },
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
        label: 'Logged',
        value: loggedCalories,
        unit: 'kcal',
        color: 'var(--text)',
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
    <Card variant="hero" className={styles.heroCard}>
      <div className={styles.headerRow}>
        <div className={styles.titleRow}>
          <span className={styles.titleIcon}>
            <CaloriesTitleIcon size={11} strokeWidth={2} />
          </span>
          <div className={styles.title}>Calories</div>
        </div>
        <div
          className={styles.tonePill}
          style={{
            '--hero-tone-color': tone.color,
            '--hero-tone-background': tone.background,
          }}
        >
          {tone.label}
        </div>
      </div>

      <div className={styles.metricBody}>
        <div className={styles.donutWrap}>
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
                <Cell
                  key={`${entry.name}-${index}`}
                  fill={entry.fill}
                  fillOpacity={entry.opacity ?? 1}
                />
              ))}
            </Pie>
          </PieChart>
        </div>

        <div className={styles.metricContent}>
          <div className={styles.primaryRow}>
            <div className={styles.primaryValue}>{remainingValue}</div>
            <div className={styles.primaryUnit}>kcal</div>
          </div>

          <div className={styles.statusLine}>
            {roundedRemaining < 0 ? 'Over target' : 'Remaining'}
          </div>

          <div className={styles.streakRow}>
            <span className={styles.streakIconWrap} style={{ '--hero-streak-color': CALORIES_COLOR }}>
              <Flame size={11} strokeWidth={2} />
            </span>
            <span className={styles.streakText}>{streak} day streak</span>
          </div>
        </div>
      </div>

      <div className={styles.footerGrid}>
        {footerItems.map(({ key, ...item }) => (
          <FooterChip key={key} {...item} />
        ))}
      </div>
    </Card>
  );
}

const FooterChip = memo(function FooterChip({ label, value, unit, color }) {
  return (
    <div className={styles.footerChip}>
      <span className={styles.footerLabel}>{label}</span>
      <div className={styles.footerValueRow}>
        <span className={styles.footerValue} style={{ '--hero-value-color': color }}>{value}</span>
        <span className={styles.footerUnit}>{unit}</span>
      </div>
    </div>
  );
});
