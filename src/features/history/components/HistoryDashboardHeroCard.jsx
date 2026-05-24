import { useLayoutEffect, useMemo, useRef, useState } from 'react';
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
const MIN_GAUGE_WIDTH = 104;
const MAX_GAUGE_WIDTH = 154;
const GAUGE_HEIGHT_RATIO = 0.58;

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
  const chartWrapRef = useRef(null);
  const measuredWidth = useElementWidth(chartWrapRef);
  const chartSize = useMemo(() => getGaugeSize(measuredWidth), [measuredWidth]);
  const cappedProgress = clamp(metric.progressRatio, 0, 1);
  const overageRatio = clamp(metric.overageRatio, 0, 1);
  const displayPercent = metric.percent;
  const showOverage = metric.overageAmount > 0;
  const fillSegments = useMemo(
    () => buildFillSegments(cappedProgress, metric.color),
    [cappedProgress, metric.color]
  );
  const trackSegments = useMemo(() => buildTrackSegments(), []);
  const overageSegments = useMemo(
    () => buildOverageSegments(overageRatio),
    [overageRatio]
  );
  const needleValue = clamp(metric.progressRatio, 0, 1) * 100;

  return (
    <div className={styles.gaugeCard}>
      <div ref={chartWrapRef} className={styles.gaugeChartWrap}>
        <div
          className={styles.gaugeChart}
          style={{ width: `${chartSize.width}px`, height: `${chartSize.height}px` }}
          aria-label={`${metric.label}: ${metric.valueLabel}`}
          role="img"
          data-over-target={showOverage ? 'true' : 'false'}
        >
          <PieChart width={chartSize.width} height={chartSize.height}>
            <Pie
              data={trackSegments}
              dataKey="value"
              cx={chartSize.cx}
              cy={chartSize.cy}
              startAngle={GAUGE_START_ANGLE}
              endAngle={GAUGE_END_ANGLE}
              innerRadius={chartSize.innerRadius}
              outerRadius={chartSize.outerRadius}
              stroke="none"
              isAnimationActive={false}
              cornerRadius={chartSize.trackCornerRadius}
            >
              {trackSegments.map((entry, index) => (
                <Cell key={`track-${metric.key}-${index}`} fill={entry.fill} />
              ))}
            </Pie>

            {fillSegments.length ? (
              <Pie
                data={fillSegments}
                dataKey="value"
                cx={chartSize.cx}
                cy={chartSize.cy}
                startAngle={GAUGE_START_ANGLE}
                endAngle={GAUGE_END_ANGLE}
                innerRadius={chartSize.innerRadius}
                outerRadius={chartSize.outerRadius}
                stroke="none"
                isAnimationActive
                animationBegin={0}
                animationDuration={760}
                animationEasing="ease-out"
                cornerRadius={chartSize.progressCornerRadius}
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
                cx={chartSize.cx}
                cy={chartSize.cy}
                startAngle={GAUGE_START_ANGLE}
                endAngle={GAUGE_END_ANGLE}
                innerRadius={chartSize.overageInnerRadius}
                outerRadius={chartSize.overageOuterRadius}
                stroke="none"
                isAnimationActive={false}
                cornerRadius={chartSize.overageCornerRadius}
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
            width={chartSize.width}
            height={chartSize.height}
            viewBox={`0 0 ${chartSize.width} ${chartSize.height}`}
            aria-hidden="true"
          >
            {renderNeedle({
              value: needleValue,
              cx: chartSize.cx,
              cy: chartSize.cy,
              innerRadius: chartSize.innerRadius,
              outerRadius: chartSize.outerRadius,
              color: 'var(--text-primary)',
            })}
          </svg>
        </div>
      </div>

      <div className={styles.gaugeContent}>
        <div className={styles.gaugeMetric}>{metric.label}</div>
        <div className={styles.gaugePercent}>{displayPercent}%</div>
        <div className={styles.gaugeValueLabel}>{metric.valueLabel}</div>
        <div
          className={styles.gaugeOverage}
          data-visible={showOverage ? 'true' : 'false'}
          aria-hidden={showOverage ? undefined : 'true'}
        >
          {showOverage ? `Over by ${metric.overageLabel}` : ' '}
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
  const rotation = safeValue * 1.8 - 180;
  const needleLength = Math.max(0, (innerRadius + outerRadius) / 2);
  const baseRadius = Math.max(3, Math.min(4.5, outerRadius * 0.06));
  const halfBaseWidth = Math.max(2, Math.min(3.4, outerRadius * 0.045));
  const tipInset = Math.max(2, outerRadius * 0.035);
  const tipX = cx + needleLength - tipInset;
  const needlePath = `M${cx} ${cy - halfBaseWidth} L${cx} ${cy + halfBaseWidth} L${tipX} ${cy} Z`;

  return (
    <g
      className={styles.gaugeNeedle}
      style={{
        '--history-gauge-needle-rotation': `${rotation}deg`,
        transformOrigin: `${cx}px ${cy}px`,
      }}
    >
      <path d={needlePath} fill={color} opacity="0.98" />
      <circle cx={cx} cy={cy} r={baseRadius} fill={color} opacity="0.98" />
    </g>
  );
}

function useElementWidth(ref) {
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) {
      return undefined;
    }

    function updateWidth() {
      setWidth(element.getBoundingClientRect().width || 0);
    }

    updateWidth();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateWidth);
      return () => window.removeEventListener('resize', updateWidth);
    }

    const observer = new ResizeObserver(updateWidth);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return width;
}

function getGaugeSize(measuredWidth) {
  const width = Math.round(clamp(measuredWidth || 132, MIN_GAUGE_WIDTH, MAX_GAUGE_WIDTH));
  const height = Math.round(width * GAUGE_HEIGHT_RATIO);
  const outerRadius = Math.round(width * 0.32);
  const innerRadius = Math.round(outerRadius * 0.72);
  const cx = width / 2;
  const cy = Math.round((height + outerRadius) / 2);
  const overageInnerRadius = Math.round(outerRadius * 1.08);
  const overageOuterRadius = Math.round(outerRadius * 1.18);

  return {
    width,
    height,
    cx,
    cy,
    innerRadius,
    outerRadius,
    overageInnerRadius,
    overageOuterRadius,
    trackCornerRadius: Math.max(7, Math.round(outerRadius * 0.17)),
    progressCornerRadius: Math.max(7, Math.round(outerRadius * 0.17)),
    overageCornerRadius: Math.max(4, Math.round(outerRadius * 0.1)),
  };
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
