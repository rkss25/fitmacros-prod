import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';

import Card from '../../../components/ui/Card';
import MiniStatCard from '../../../components/ui/MiniStatCard';
import { appIcons } from '../../../components/ui/appIcons';
import { getInclusiveDayCount } from '../../../lib/utils/dateRange';
import { formatMacroSummary } from '../../../lib/utils/format';

import styles from './HistoryDashboardHeroCard.module.css';

export default function HistoryDashboardHeroCard({
  title = '',
  summaryDays = [],
  historyInsights = null,
  normalizedDateRange = null,
  activeTarget = null,
}) {
  const summary = buildHeroStats({
    summaryDays,
    historyInsights,
    normalizedDateRange,
    activeTarget,
  });

  return (
    <Card variant="hero" padding="var(--space-5)" className={styles.card}>
      <div className={styles.dateRow}>
        <span className={styles.dateText}>{title}</span>
      </div>

      <div className={styles.statsGrid} aria-label="History summary">
        <MiniStatCard
          icon={appIcons.history.calories}
          label="Avg Calories"
          value={`${summary.averageCalories}kcal`}
          iconTone="kcal"
          className={styles.statCard}
        />
        <MiniStatCard
          icon={appIcons.history.macros}
          label="Avg Macros"
          value={summary.averageMacros}
          className={styles.statCard}
        />
        <MiniStatCard
          icon={appIcons.history.consistency}
          label="Consistency"
          value={`${summary.consistency}%`}
          className={styles.statCard}
        />
        <MiniStatCard
          icon={appIcons.history.target}
          label="Adherence"
          value={`${summary.adherence}%`}
          className={styles.statCard}
        />
      </div>

      <div className={styles.gaugeGrid} aria-label="Consumption versus target">
        {summary.gauges.map((gauge) => (
          <NeedlePieGauge key={gauge.key} gauge={gauge} />
        ))}
      </div>
    </Card>
  );
}

function NeedlePieGauge({ gauge }) {
  return (
    <div className={styles.gaugeCard}>
      <div
        className={styles.gaugeChart}
        data-chart-engine="recharts"
        role="img"
        aria-label={`${gauge.label}: ${gauge.totalLabel} of ${gauge.targetLabel}`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={gauge.chartData}
              cx="50%"
              cy="50%"
              innerRadius="56%"
              outerRadius="86%"
              dataKey="value"
              startAngle={90}
              endAngle={-270}
              stroke="none"
              isAnimationActive={false}
            >
              {gauge.chartData.map((entry) => (
                <Cell
                  key={`${gauge.key}-${entry.name}`}
                  fill={entry.fill}
                  fillOpacity={entry.opacity ?? 1}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <span
          className={styles.gaugeNeedle}
          style={{ '--history-gauge-needle-angle': `${gauge.needleAngle}deg` }}
          aria-hidden="true"
        />
        <span className={styles.gaugeHub} aria-hidden="true" />
        <span className={styles.gaugeCenter}>
          <span className={styles.gaugePercent}>{gauge.percentLabel}</span>
          <span className={styles.gaugeUnit}>target</span>
        </span>
      </div>
      <div className={styles.gaugeMeta}>
        <span className={styles.gaugeLabel}>{gauge.label}</span>
        <span className={styles.gaugeValue}>{gauge.totalLabel}</span>
      </div>
    </div>
  );
}

function buildHeroStats({
  summaryDays = [],
  historyInsights = null,
  normalizedDateRange = null,
  activeTarget = null,
}) {
  const safeDays = Array.isArray(summaryDays) ? summaryDays : [];
  const averageCalories = Math.round(Number(historyInsights?.averageCalories || 0));
  const averageProtein = Math.round(Number(historyInsights?.averageProtein || 0));
  const averageCarbs = Math.round(Number(historyInsights?.averageCarbs || 0));
  const averageFat = Math.round(Number(historyInsights?.averageFat || 0));
  const totalRangeDays = getInclusiveDayCount(
    normalizedDateRange?.startDate,
    normalizedDateRange?.endDate
  );
  const loggedDays = safeDays.filter((day) => Number(day?.entryCount || 0) > 0).length;
  const consistency = totalRangeDays > 0
    ? Math.min(Math.round((loggedDays / totalRangeDays) * 100), 100)
    : 0;
  const totals = buildRangeTotals(safeDays);
  const targetDays = totalRangeDays > 0 ? totalRangeDays : safeDays.length;
  const gauges = buildGaugeMetrics({ totals, activeTarget, targetDays });

  return {
    averageCalories,
    averageMacros: formatMacroSummary({
      proteinG: averageProtein,
      carbsG: averageCarbs,
      fatG: averageFat,
    }),
    consistency,
    adherence: Math.round(Number(historyInsights?.adherence || 0)),
    gauges,
  };
}

function buildRangeTotals(days) {
  return days.reduce(
    (totals, day) => {
      const dayTotals = day?.totals || {};
      return {
        kcal: totals.kcal + Number(dayTotals.kcal || 0),
        proteinG: totals.proteinG + Number(dayTotals.proteinG || 0),
        carbsG: totals.carbsG + Number(dayTotals.carbsG || 0),
        fatG: totals.fatG + Number(dayTotals.fatG || 0),
      };
    },
    { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 }
  );
}

function buildGaugeMetrics({ totals, activeTarget, targetDays }) {
  const safeTargetDays = Math.max(Number(targetDays || 0), 0);
  const gaugeConfig = [
    {
      key: 'calories',
      label: 'Calories',
      value: totals.kcal,
      target: Number(activeTarget?.kcal || 0) * safeTargetDays,
      unit: 'kcal',
      color: 'var(--macro-kcal)',
    },
    {
      key: 'protein',
      label: 'Protein',
      value: totals.proteinG,
      target: Number(activeTarget?.proteinG || 0) * safeTargetDays,
      unit: 'g',
      color: 'var(--macro-protein)',
    },
    {
      key: 'carbs',
      label: 'Carbs',
      value: totals.carbsG,
      target: Number(activeTarget?.carbsG || 0) * safeTargetDays,
      unit: 'g',
      color: 'var(--macro-carbs)',
    },
    {
      key: 'fat',
      label: 'Fat',
      value: totals.fatG,
      target: Number(activeTarget?.fatG || 0) * safeTargetDays,
      unit: 'g',
      color: 'var(--macro-fat)',
    },
  ];

  return gaugeConfig.map((item) => buildGaugeMetric(item));
}

function buildGaugeMetric({ key, label, value, target, unit, color }) {
  const safeValue = Math.max(Number(value || 0), 0);
  const safeTarget = Math.max(Number(target || 0), 0);
  const ratio = safeTarget > 0 ? safeValue / safeTarget : 0;
  const displayPercent = safeTarget > 0 ? Math.round(ratio * 100) : 0;
  const cappedRatio = Math.min(ratio, 1.25);

  return {
    key,
    label,
    color,
    chartData: [
      {
        name: 'Consumed',
        value: safeTarget > 0 ? Math.min(safeValue, safeTarget) : 0,
        fill: color,
      },
      {
        name: 'Remaining',
        value: safeTarget > 0 ? Math.max(safeTarget - safeValue, 0) : 1,
        fill: 'var(--history-gauge-track)',
        opacity: 1,
      },
    ],
    needleAngle: -90 + cappedRatio * 360,
    percentLabel: `${displayPercent}%`,
    totalLabel: `${formatCompactMetric(safeValue)}${unit}`,
    targetLabel: safeTarget > 0 ? `${formatCompactMetric(safeTarget)}${unit}` : `0${unit}`,
  };
}

function formatCompactMetric(value) {
  const rounded = Math.round(Number(value || 0));
  if (Math.abs(rounded) >= 10000) {
    return `${Math.round(rounded / 1000)}k`;
  }
  if (Math.abs(rounded) >= 1000) {
    const compact = rounded / 1000;
    return `${compact.toFixed(compact >= 10 ? 0 : 1).replace(/\.0$/, '')}k`;
  }
  return String(rounded);
}
