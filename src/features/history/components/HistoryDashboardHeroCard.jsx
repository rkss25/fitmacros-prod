import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';

import Card from '../../../components/ui/Card';
import MiniStatCard from '../../../components/ui/MiniStatCard';
import { appIcons } from '../../../components/ui/appIcons';
import { DASHBOARD_CHART_COLORS } from '../../dashboard/lib/chartTheme';
import { getInclusiveDayCount } from '../../../lib/utils/dateRange';
import { formatMacroSummary } from '../../../lib/utils/format';

import styles from './HistoryDashboardHeroCard.module.css';

const EMPTY_TRACK_COLOR = DASHBOARD_CHART_COLORS.emptyTrack;
const OVERAGE_COLOR = DASHBOARD_CHART_COLORS.overage;
const GAUGE_CHART_HEIGHT = 108;
const GAUGE_START_ANGLE = 180;
const GAUGE_END_ANGLE = 0;
const RADIAN = Math.PI / 180;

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

      <div className={styles.gaugeGrid} aria-label="History target charts">
        {summary.targetCharts.map((metric) => (
          <HistoryNeedleGaugeCard key={metric.key} metric={metric} />
        ))}
      </div>
    </Card>
  );
}

function HistoryNeedleGaugeCard({ metric }) {
  const cappedProgress = clamp(metric.progressRatio, 0, 1);
  const overageRatio = clamp(metric.overageRatio, 0, 1);
  const displayPercent = metric.percent;
  const showOverage = metric.overageAmount > 0;
  const fillSegments = buildFillSegments(cappedProgress, metric.color);
  const trackSegments = buildTrackSegments();
  const overageSegments = buildOverageSegments(overageRatio);
  const needleValue = clamp(metric.progressRatio, 0, 1) * 100;

  return (
    <div className={styles.gaugeCard}>
      <div className={styles.gaugeChartWrap}>
        <div
          className={styles.gaugeChart}
          aria-label={`${metric.label}: ${metric.valueLabel}`}
          role="img"
          data-over-target={showOverage ? 'true' : 'false'}
        >
          <ResponsiveContainer width="100%" height={GAUGE_CHART_HEIGHT}>
            <PieChart>
              <Pie
                data={trackSegments}
                dataKey="value"
                cx="50%"
                cy="88%"
                startAngle={GAUGE_START_ANGLE}
                endAngle={GAUGE_END_ANGLE}
                innerRadius="58%"
                outerRadius="76%"
                stroke="none"
                isAnimationActive={false}
              >
                {trackSegments.map((entry, index) => (
                  <Cell key={`track-${metric.key}-${index}`} fill={entry.fill} />
                ))}
              </Pie>

              {fillSegments.length ? (
                <Pie
                  data={fillSegments}
                  dataKey="value"
                  cx="50%"
                  cy="88%"
                  startAngle={GAUGE_START_ANGLE}
                  endAngle={GAUGE_END_ANGLE}
                  innerRadius="58%"
                  outerRadius="76%"
                  stroke="none"
                  isAnimationActive
                  animationBegin={0}
                  animationDuration={700}
                  animationEasing="ease-out"
                >
                  {fillSegments.map((entry, index) => (
                    <Cell
                      key={`fill-${metric.key}-${index}`}
                      fill={entry.fill}
                      fillOpacity={entry.opacity ?? 1}
                    />
                  ))}
                </Pie>
              ) : null}

              {showOverage ? (
                <Pie
                  data={overageSegments}
                  dataKey="value"
                  cx="50%"
                  cy="88%"
                  startAngle={GAUGE_START_ANGLE}
                  endAngle={GAUGE_END_ANGLE}
                  innerRadius="80%"
                  outerRadius="88%"
                  stroke="none"
                  isAnimationActive={false}
                >
                  {overageSegments.map((entry, index) => (
                    <Cell
                      key={`overage-${metric.key}-${index}`}
                      fill={entry.fill}
                      fillOpacity={entry.opacity ?? 1}
                    />
                  ))}
                </Pie>
              ) : null}

              {renderNeedle({
                value: needleValue,
                cx: '50%',
                cy: '88%',
                innerRadius: '58%',
                outerRadius: '76%',
                color: 'var(--text-primary)',
              })}
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className={styles.gaugeContent}>
        <div className={styles.gaugeMetric}>{metric.label}</div>
        <div className={styles.gaugePercent}>{displayPercent}%</div>
        <div className={styles.gaugeValueLabel}>{metric.valueLabel}</div>
        {showOverage ? (
          <div className={styles.gaugeOverage}>Over by {metric.overageLabel}</div>
        ) : (
          <div className={styles.gaugeTargetNote}>Target</div>
        )}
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

  const totals = safeDays.reduce(
    (accumulator, day) => {
      accumulator.kcal += toNonNegativeNumber(day?.totals?.kcal);
      accumulator.proteinG += toNonNegativeNumber(day?.totals?.proteinG);
      accumulator.carbsG += toNonNegativeNumber(day?.totals?.carbsG);
      accumulator.fatG += toNonNegativeNumber(day?.totals?.fatG);
      return accumulator;
    },
    { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 }
  );

  const active = activeTarget || {};
  const chartDefinitions = [
    {
      key: 'kcal',
      label: 'Calories',
      color: 'var(--macro-kcal)',
      unit: 'kcal',
      current: totals.kcal,
      target: toNonNegativeNumber(active?.kcal) * Math.max(totalRangeDays, 0),
    },
    {
      key: 'protein',
      label: 'Protein',
      color: 'var(--macro-protein)',
      unit: 'g',
      current: totals.proteinG,
      target: toNonNegativeNumber(active?.proteinG) * Math.max(totalRangeDays, 0),
    },
    {
      key: 'carbs',
      label: 'Carbs',
      color: 'var(--macro-carbs)',
      unit: 'g',
      current: totals.carbsG,
      target: toNonNegativeNumber(active?.carbsG) * Math.max(totalRangeDays, 0),
    },
    {
      key: 'fat',
      label: 'Fat',
      color: 'var(--macro-fat)',
      unit: 'g',
      current: totals.fatG,
      target: toNonNegativeNumber(active?.fatG) * Math.max(totalRangeDays, 0),
    },
  ];

  return {
    averageCalories,
    averageMacros: formatMacroSummary({
      proteinG: averageProtein,
      carbsG: averageCarbs,
      fatG: averageFat,
    }),
    consistency,
    adherence: Math.round(Number(historyInsights?.adherence || 0)),
    targetCharts: chartDefinitions.map((definition) => buildTargetChartMetric(definition)),
  };
}

function buildTargetChartMetric(metric) {
  const current = toNonNegativeNumber(metric.current);
  const target = toNonNegativeNumber(metric.target);
  const progressRatio = target > 0 ? current / target : current > 0 ? 1 : 0;
  const cappedProgress = clamp(progressRatio, 0, 1);
  const overageAmount = target > 0 && current > target ? current - target : 0;
  const overageRatio = target > 0 && overageAmount > 0 ? overageAmount / target : 0;

  return {
    ...metric,
    progressRatio,
    cappedProgress,
    overageAmount,
    overageRatio,
    percent: target > 0 ? Math.round((current / target) * 100) : current > 0 ? 100 : 0,
    valueLabel: `${formatWholeNumber(current)} / ${formatWholeNumber(target)} ${metric.unit}`,
    overageLabel: `${formatWholeNumber(overageAmount)} ${metric.unit}`,
  };
}

function buildTrackSegments() {
  return [{ name: 'Track', value: 100, fill: EMPTY_TRACK_COLOR, opacity: 1 }];
}

function buildFillSegments(progressRatio, color) {
  const value = clamp(progressRatio, 0, 1) * 100;

  if (value <= 0) {
    return [];
  }

  if (value >= 100) {
    return [{ name: 'Value', value: 100, fill: color, opacity: 1 }];
  }

  return [
    { name: 'Value', value, fill: color, opacity: 1 },
    { name: 'Remainder', value: 100 - value, fill: 'transparent', opacity: 0 },
  ];
}

function buildOverageSegments(overageRatio) {
  const value = clamp(overageRatio, 0, 1) * 100;

  if (value <= 0) {
    return [];
  }

  if (value >= 100) {
    return [{ name: 'Overage', value: 100, fill: OVERAGE_COLOR, opacity: 1 }];
  }

  return [
    { name: 'Overage', value, fill: OVERAGE_COLOR, opacity: 1 },
    { name: 'Remainder', value: 100 - value, fill: 'transparent', opacity: 0 },
  ];
}

function renderNeedle({ value, cx, cy, innerRadius, outerRadius, color }) {
  const safeValue = clamp(toNonNegativeNumber(value), 0, 100);
  const centerX = toCoordinate(cx);
  const centerY = toCoordinate(cy);
  const inner = toRadius(innerRadius, GAUGE_CHART_HEIGHT);
  const outer = toRadius(outerRadius, GAUGE_CHART_HEIGHT);
  const angle = 180 - (safeValue / 100) * 180;
  const length = inner + (outer - inner) * 0.96;
  const baseRadius = 3.5;
  const sin = Math.sin(-RADIAN * angle);
  const cos = Math.cos(-RADIAN * angle);
  const x0 = centerX;
  const y0 = centerY;
  const xp = x0 + length * cos;
  const yp = y0 + length * sin;
  const xa = x0 + baseRadius * sin;
  const ya = y0 - baseRadius * cos;
  const xb = x0 - baseRadius * sin;
  const yb = y0 + baseRadius * cos;

  return (
    <g>
      <circle cx={x0} cy={y0} r={baseRadius} fill={color} />
      <path d={`M${xa} ${ya} L${xb} ${yb} L${xp} ${yp} Z`} fill={color} opacity="0.96" />
    </g>
  );
}

function toCoordinate(value) {
  if (typeof value === 'string' && value.endsWith('%')) {
    return (parseFloat(value) / 100) * GAUGE_CHART_HEIGHT;
  }

  return Number(value);
}

function toRadius(value, containerSize) {
  if (typeof value === 'string' && value.endsWith('%')) {
    return (parseFloat(value) / 100) * (containerSize / 2);
  }

  return Number(value);
}

function toNonNegativeNumber(value) {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return 0;
  }

  return Math.max(numericValue, 0);
}

function formatWholeNumber(value) {
  return Math.round(toNonNegativeNumber(value)).toLocaleString('en-US');
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
