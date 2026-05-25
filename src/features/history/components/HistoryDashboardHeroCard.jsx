import { useMemo } from 'react';
import { Cell, Pie, PieChart } from 'recharts';

import Card from '../../../components/ui/Card';
import MiniStatCard from '../../../components/ui/MiniStatCard';
import { appIcons } from '../../../components/ui/appIcons';
import { DASHBOARD_CHART_COLORS } from '../../dashboard/lib/chartTheme';
import { getInclusiveDayCount } from '../../../lib/utils/dateRange';
import { formatMacroSummary } from '../../../lib/utils/format';

import styles from './HistoryDashboardHeroCard.module.css';

const EMPTY_TRACK_COLOR = DASHBOARD_CHART_COLORS.emptyTrack;
const OVERAGE_COLOR = DASHBOARD_CHART_COLORS.overage;
const GAUGE_START_ANGLE = 180;
const GAUGE_END_ANGLE = 0;
const RADIAN = Math.PI / 180;
const GAUGE_WIDTH = 200;
const GAUGE_HEIGHT = 128;
const GAUGE_CENTER_X = 100;
const GAUGE_CENTER_Y = 102;
const GAUGE_INNER_RADIUS = 48;
const GAUGE_OUTER_RADIUS = 62;
const GAUGE_OVERAGE_INNER_RADIUS = 69;
const GAUGE_OVERAGE_OUTER_RADIUS = 78;
const GAUGE_TRACK_CORNER_RADIUS = 8;
const GAUGE_PROGRESS_CORNER_RADIUS = 8;
const GAUGE_OVERAGE_CORNER_RADIUS = 6;
const GAUGE_NORMAL_NEEDLE_RADIUS = (GAUGE_INNER_RADIUS + GAUGE_OUTER_RADIUS) / 2;
const GAUGE_OVERAGE_NEEDLE_RADIUS = (GAUGE_OVERAGE_INNER_RADIUS + GAUGE_OVERAGE_OUTER_RADIUS) / 2;
const MIN_REMAINDER_SEGMENT = 0.001;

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
  const showOverage = metric.overageAmount > 0;
  const fillSegments = useMemo(
    () => buildFillSegments(metric.progressRatio, metric.color),
    [metric.color, metric.progressRatio]
  );
  const overageSegments = useMemo(
    () => buildOverageSegments(metric.overageRatio),
    [metric.overageRatio]
  );
  const overageSpaceSegments = useMemo(() => buildReservedOverageSpaceSegments(), []);
  const needleState = getNeedleState(metric);

  return (
    <div className={styles.gaugeCard}>
      <div className={styles.gaugeChartWrap}>
        <div
          className={styles.gaugeChart}
          aria-label={`${metric.label}: ${metric.valueLabel}`}
          role="img"
          data-over-target={showOverage ? 'true' : 'false'}
        >
          <PieChart width={GAUGE_WIDTH} height={GAUGE_HEIGHT}>
            <Pie
              data={buildTrackSegments()}
              dataKey="value"
              cx={GAUGE_CENTER_X}
              cy={GAUGE_CENTER_Y}
              startAngle={GAUGE_START_ANGLE}
              endAngle={GAUGE_END_ANGLE}
              innerRadius={GAUGE_INNER_RADIUS}
              outerRadius={GAUGE_OUTER_RADIUS}
              stroke="none"
              isAnimationActive={false}
              cornerRadius={GAUGE_TRACK_CORNER_RADIUS}
            >
              <Cell fill={EMPTY_TRACK_COLOR} />
            </Pie>

            <Pie
              data={overageSpaceSegments}
              dataKey="value"
              cx={GAUGE_CENTER_X}
              cy={GAUGE_CENTER_Y}
              startAngle={GAUGE_START_ANGLE}
              endAngle={GAUGE_END_ANGLE}
              innerRadius={GAUGE_OVERAGE_INNER_RADIUS}
              outerRadius={GAUGE_OVERAGE_OUTER_RADIUS}
              stroke="none"
              isAnimationActive={false}
              cornerRadius={GAUGE_OVERAGE_CORNER_RADIUS}
            >
              {overageSpaceSegments.map((entry, index) => (
                <Cell
                  key={`over-space-${metric.key}-${index}`}
                  fill={entry.fill}
                  fillOpacity={entry.opacity}
                />
              ))}
            </Pie>

            {fillSegments.length ? (
              <Pie
                data={fillSegments}
                dataKey="value"
                cx={GAUGE_CENTER_X}
                cy={GAUGE_CENTER_Y}
                startAngle={GAUGE_START_ANGLE}
                endAngle={GAUGE_END_ANGLE}
                innerRadius={GAUGE_INNER_RADIUS}
                outerRadius={GAUGE_OUTER_RADIUS}
                stroke="none"
                isAnimationActive
                animationBegin={0}
                animationDuration={760}
                animationEasing="ease-out"
                cornerRadius={GAUGE_PROGRESS_CORNER_RADIUS}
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
                cx={GAUGE_CENTER_X}
                cy={GAUGE_CENTER_Y}
                startAngle={GAUGE_START_ANGLE}
                endAngle={GAUGE_END_ANGLE}
                innerRadius={GAUGE_OVERAGE_INNER_RADIUS}
                outerRadius={GAUGE_OVERAGE_OUTER_RADIUS}
                stroke="none"
                isAnimationActive
                animationBegin={0}
                animationDuration={760}
                animationEasing="ease-out"
                cornerRadius={GAUGE_OVERAGE_CORNER_RADIUS}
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
          </PieChart>
          <svg
            className={styles.gaugeNeedleLayer}
            viewBox={`0 0 ${GAUGE_WIDTH} ${GAUGE_HEIGHT}`}
            aria-hidden="true"
          >
            {renderNeedle({
              angle: needleState.angle,
              cx: GAUGE_CENTER_X,
              cy: GAUGE_CENTER_Y,
              radius: needleState.radius,
              color: 'var(--text-primary)',
            })}
          </svg>
        </div>
      </div>

      <div className={styles.gaugeContent}>
        <div className={styles.gaugeMetric}>{metric.label}</div>
        <div className={styles.gaugePercent}>{metric.percent}%</div>
        <div className={styles.gaugeValueLabel}>{metric.valueLabel}</div>
        <div
          className={styles.gaugeOverage}
          data-visible={showOverage ? 'true' : 'false'}
          aria-hidden={showOverage ? undefined : 'true'}
        >
          {showOverage ? `Over by ${metric.overageLabel}` : 'Over by 0 g'}
        </div>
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

function buildReservedOverageSpaceSegments() {
  return [
    { name: 'Reserved overage space', value: 100, fill: 'transparent', opacity: 0 },
  ];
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
    {
      name: 'Hidden remainder',
      value: Math.max(100 - value, MIN_REMAINDER_SEGMENT),
      fill: 'transparent',
      opacity: 0,
    },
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
    { name: 'Overage', value: Math.max(value, MIN_REMAINDER_SEGMENT), fill: OVERAGE_COLOR, opacity: 1 },
    {
      name: 'Hidden remainder',
      value: Math.max(100 - value, MIN_REMAINDER_SEGMENT),
      fill: 'transparent',
      opacity: 0,
    },
  ];
}

function getNeedleState(metric) {
  const isOverTarget = metric.overageAmount > 0;

  if (isOverTarget) {
    const overProgress = clamp(metric.overageRatio, 0, 1);
    return {
      angle: GAUGE_START_ANGLE - overProgress * 180,
      radius: GAUGE_OVERAGE_NEEDLE_RADIUS,
    };
  }

  const progress = clamp(metric.progressRatio, 0, 1);
  return {
    angle: GAUGE_START_ANGLE - progress * 180,
    radius: GAUGE_NORMAL_NEEDLE_RADIUS,
  };
}

function renderNeedle({ angle, cx, cy, radius, color }) {
  const safeAngle = clamp(toNonNegativeNumber(angle), 0, 180);
  const baseRadius = 4;
  const halfBaseWidth = 2.6;
  const tipInset = 4;
  const tipRadius = Math.max(radius - tipInset, 0);
  const tipX = cx + tipRadius;
  const needlePath = `M${cx} ${cy - halfBaseWidth} L${cx} ${cy + halfBaseWidth} L${tipX} ${cy} Z`;

  return (
    <g
      className={styles.gaugeNeedle}
      style={{
        '--history-gauge-needle-rotation': `${-safeAngle}deg`,
        transformOrigin: `${cx}px ${cy}px`,
      }}
    >
      <path d={needlePath} fill={color} opacity="0.98" />
      <circle cx={cx} cy={cy} r={baseRadius} fill={color} opacity="0.98" />
    </g>
  );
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
