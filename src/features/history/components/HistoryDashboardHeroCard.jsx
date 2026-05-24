import { Cell, Pie, PieChart } from 'recharts';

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
  const chartData = gauge.chartData;

  return (
    <div className={styles.gaugeCard}>
      <div
        className={styles.gaugeChart}
        data-chart-engine="recharts"
        role="img"
        aria-label={`${gauge.label}: ${gauge.totalLabel} of ${gauge.targetLabel}`}
      >
        <PieChart width={124} height={78} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
          <Pie
            data={chartData}
            cx={62}
            cy={62}
            startAngle={180}
            endAngle={0}
            innerRadius={34}
            outerRadius={46}
            paddingAngle={2}
            cornerRadius={8}
            dataKey="value"
            stroke="none"
            isAnimationActive
            animationBegin={120}
            animationDuration={720}
          >
            {chartData.map((entry) => (
              <Cell
                key={`${gauge.key}-${entry.name}`}
                fill={entry.fill}
                fillOpacity={entry.opacity ?? 1}
              />
            ))}
          </Pie>
          {renderNeedle({
            value: gauge.needleValue,
            data: chartData,
            cx: 62,
            cy: 62,
            innerRadius: 34,
            outerRadius: 46,
            color: 'var(--text-primary)',
          })}
        </PieChart>
      </div>
      <div className={styles.gaugeMeta}>
        <span className={styles.gaugeLabel}>{gauge.label}</span>
        <span className={styles.gaugePercent}>{gauge.percentLabel}</span>
        <span className={styles.gaugeValue}>{gauge.valueLabel}</span>
      </div>
    </div>
  );
}

function renderNeedle({ value, data, cx, cy, innerRadius, outerRadius, color }) {
  const RADIAN = Math.PI / 180;
  const total = data.reduce((sum, entry) => sum + Number(entry.value || 0), 0);
  if (total <= 0) {
    return null;
  }

  const safeValue = Math.max(0, Math.min(Number(value || 0), total));
  const angle = 180 * (1 - safeValue / total);
  const length = (innerRadius + 2 * outerRadius) / 3;
  const sin = Math.sin(-RADIAN * angle);
  const cos = Math.cos(-RADIAN * angle);
  const radius = 4;
  const x0 = cx;
  const y0 = cy;
  const xBaseLeft = x0 + radius * sin;
  const yBaseLeft = y0 - radius * cos;
  const xBaseRight = x0 - radius * sin;
  const yBaseRight = y0 + radius * cos;
  const xTip = x0 + length * cos;
  const yTip = y0 + length * sin;

  return (
    <g aria-hidden="true" className={styles.needleLayer}>
      <circle cx={x0} cy={y0} r={radius} fill={color} />
      <path
        d={`M${xBaseLeft},${yBaseLeft}L${xBaseRight},${yBaseRight}L${xTip},${yTip}Z`}
        fill={color}
      />
    </g>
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
        name: 'Target range',
        value: 100,
        fill: color,
      },
      {
        name: 'Above target',
        value: 25,
        fill: 'var(--history-gauge-over-target)',
      },
    ],
    needleValue: Math.min(cappedRatio * 100, 125),
    percentLabel: `${displayPercent}%`,
    totalLabel: `${formatCompactMetric(safeValue)}${unit}`,
    targetLabel: safeTarget > 0 ? `${formatCompactMetric(safeTarget)}${unit}` : `0${unit}`,
    valueLabel: safeTarget > 0
      ? `${formatCompactMetric(safeValue)} / ${formatCompactMetric(safeTarget)}${unit}`
      : `${formatCompactMetric(safeValue)}${unit}`,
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
