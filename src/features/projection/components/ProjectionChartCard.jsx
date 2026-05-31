import React from 'react';
import ChartFrame, {
  ChartReferenceLine,
  ChartSeriesLine,
} from '../../../components/ui/charts/ChartFrame';
import ChartCardFrame, {
  ChartTooltip,
  ChartTooltipLabel,
  ChartTooltipRow,
} from '../../../components/ui/charts/ChartCardFrame';
import IconButton from '../../../components/ui/IconButton';
import { appIcons } from '../../../components/ui/appIcons';

import styles from './ProjectionChartCard.module.css';

const CHART_MARGIN = { top: 4, right: 12, bottom: 4, left: -6 };
const COMPACT_CHART_MARGIN = { top: 4, right: 8, bottom: 4, left: -8 };
const CHART_SERIES = [
  { key: 'worstWeight', label: 'Worst case', color: 'var(--projection-chart-worst)' },
  { key: 'realisticWeight', label: 'Realistic', color: 'var(--projection-chart-realistic)' },
  { key: 'bestWeight', label: 'Best case', color: 'var(--projection-chart-best)' },
];

export default function ProjectionChartCard({
  chart,
  goal,
  title = 'Projection',
  compact = false,
  className = '',
  onOpenDetailedReport = null,
  scenario = null,
  referenceMetrics = null,
  metrics = null,
}) {
  const isMobileChart = useProjectionChartViewport();

  if (!chart?.points?.length) {
    return null;
  }

  const first = chart.points[0];
  const latest = chart.points[chart.points.length - 1];
  const footerItems = [
    {
      key: 'start',
      label: 'Start',
      value: first?.realisticWeight ?? '—',
      unit: first?.realisticWeight ? 'kg' : '',
    },
    {
      key: 'projected',
      label: 'Projected',
      value: latest?.realisticWeight ?? '—',
      unit: latest?.realisticWeight ? 'kg' : '',
    },
    {
      key: 'target',
      label: goal === 'maintain' ? 'Maintain' : 'Target',
      value: first?.targetWeight ?? '—',
      unit: first?.targetWeight ? 'kg' : '',
    },
  ];

  const ticks = buildYAxisTicks(chart.yMin, chart.yMax, compact ? 4 : 5);
  const axisMode = scenario?.planningMode === 'targetDate' ? 'date' : 'week';
  const data = buildChartData(chart.points);
  const xAxisTicks = buildXAxisTicks(data, { axisMode, compact: compact || isMobileChart });
  const summaryItems = buildProjectionSummaryItems({ scenario, referenceMetrics, metrics, chart });

  return (
    <ChartCardFrame
      title={title}
      footerItems={footerItems}
      footerClassName={styles.footer}
      actions={
        onOpenDetailedReport ? (
          <IconButton
            icon={appIcons.projection.report}
            onClick={onOpenDetailedReport}
            title="Open detailed report"
            aria-label="Open detailed report"
            size={18}
            strokeWidth={2.15}
            variant="subtle"
            surface="hover"
            highlight="hover"
            highlightSurface="none"
            className={styles.reportButton}
          />
        ) : null
      }
      className={[
        styles.card,
        compact ? styles.compact : '',
        className,
      ].filter(Boolean).join(' ')}
    >
      <div className={styles.chartSurface} data-axis-mode={axisMode}>
        <ChartFrame
          data={data}
          ticks={ticks}
          domain={[chart.yMin, chart.yMax]}
          margin={compact ? COMPACT_CHART_MARGIN : CHART_MARGIN}
          height={resolveChartHeight({ compact, isMobileChart })}
          xAxisTicks={xAxisTicks}
          xAxisDataKey="week"
          xAxisTickFormatter={(value) => formatAxisTick(value, axisMode, scenario?.startDate)}
          xAxisHeight={axisMode === 'date' ? 34 : 28}
          xAxisTickMargin={8}
          xAxisMinTickGap={axisMode === 'date' ? 18 : 12}
          yAxisWidth={30}
          tooltip={<ProjectionChartTooltip axisMode={axisMode} startDate={scenario?.startDate} />}
        >
          <ChartReferenceLine value={first?.targetWeight} color="var(--projection-chart-target)" strokeDasharray="5 5" />
          {CHART_SERIES.map((series) => (
            <ChartSeriesLine
              key={series.key}
              dataKey={series.key}
              color={series.color}
              strokeWidth={series.key === 'realisticWeight' ? 1.1 : 0.9}
            />
          ))}
        </ChartFrame>
      </div>

      <div className={styles.chartLegend}>
        <LegendPill label="Worst case" tone="warning" />
        <LegendPill label="Realistic" tone="premium" />
        <LegendPill label="Best case" tone="success" />
        <LegendPill
          label={goal === 'maintain' ? 'Maintenance target' : 'Target line'}
          tone="accent"
        />
      </div>

      <div className={styles.summaryGrid} aria-label="Projection context">
        {summaryItems.map((item) => (
          <div key={item.key} className={styles.summaryCard}>
            <span className={styles.summaryLabel}>{item.label}</span>
            <span className={styles.summaryValue}>{item.value}</span>
          </div>
        ))}
      </div>
    </ChartCardFrame>
  );
}


function resolveChartHeight({ compact = false, isMobileChart = false } = {}) {
  if (compact) return isMobileChart ? 150 : 178;
  return isMobileChart ? 170 : 236;
}

function useProjectionChartViewport() {
  const [isMobileChart, setIsMobileChart] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const query = window.matchMedia('(max-width: 560px)');
    const sync = () => setIsMobileChart(Boolean(query.matches));
    sync();

    if (typeof query.addEventListener === 'function') {
      query.addEventListener('change', sync);
      return () => query.removeEventListener('change', sync);
    }

    query.addListener?.(sync);
    return () => query.removeListener?.(sync);
  }, []);

  return isMobileChart;
}

function ProjectionChartTooltip({ active, payload, label, axisMode, startDate }) {
  if (!active || !payload?.length) {
    return null;
  }

  const rows = CHART_SERIES.map((series) => {
    const match = payload.find((item) => item.dataKey === series.key);
    return match
      ? {
          ...series,
          value: `${roundDisplay(match.value, 2)} kg`,
        }
      : null;
  }).filter(Boolean);

  return (
    <ChartTooltip>
      <ChartTooltipLabel>{formatTooltipLabel(label, axisMode, startDate)}</ChartTooltipLabel>
      {rows.map((row) => (
        <ChartTooltipRow
          key={row.key}
          color={row.color}
          label={row.label}
          value={row.value}
        />
      ))}
    </ChartTooltip>
  );
}

function LegendPill({ label, tone }) {
  const toneClass =
    tone === 'warning'
      ? styles.legendWarning
      : tone === 'success'
      ? styles.legendSuccess
      : tone === 'accent'
      ? styles.legendAccent
      : styles.legendPremium;

  return <div className={[styles.legendPill, toneClass].join(' ')}>{label}</div>;
}


function buildChartData(points = []) {
  return points.map((point) => ({
    ...point,
    week: Number(point?.week || 0),
    label: String(Number(point?.week || 0)),
  }));
}

function buildXAxisTicks(points = [], { axisMode = 'week', compact = false } = {}) {
  const weeks = points
    .map((point) => Number(point?.week))
    .filter((week) => Number.isFinite(week));
  const maxWeek = Math.max(...weeks, 0);

  if (maxWeek <= 0) return [0];

  if (compact && axisMode === 'date') {
    return uniqueSortedTicks([0, Math.round(maxWeek / 2), maxWeek]);
  }

  if (compact) {
    const step = maxWeek <= 12 ? 4 : maxWeek <= 24 ? 6 : maxWeek <= 36 ? 9 : 13;
    return buildSteppedTicks(maxWeek, step);
  }

  const step = maxWeek <= 8 ? 2 : maxWeek <= 14 ? 3 : maxWeek <= 28 ? 6 : 13;
  return buildSteppedTicks(maxWeek, step);
}

function buildSteppedTicks(maxWeek, step) {
  const tickWeeks = [];
  for (let week = 0; week <= maxWeek; week += step) {
    tickWeeks.push(week);
  }
  if (!tickWeeks.includes(maxWeek)) {
    tickWeeks.push(maxWeek);
  }

  return uniqueSortedTicks(tickWeeks);
}

function uniqueSortedTicks(ticks) {
  return Array.from(new Set(ticks.filter((tick) => Number.isFinite(tick)))).sort((a, b) => a - b);
}

function formatAxisTick(value, axisMode, startDate) {
  const week = Number(value || 0);
  if (axisMode === 'date') {
    return formatShortDate(addDaysToIsoDate(normalizeIsoDate(startDate, getTodayDateIso()), week * 7));
  }

  return String(week);
}

function formatTooltipLabel(label, axisMode, startDate) {
  const week = Number(label || 0);
  if (axisMode === 'date') {
    return formatLongDate(addDaysToIsoDate(normalizeIsoDate(startDate, getTodayDateIso()), week * 7));
  }

  return week === 0 ? 'Now' : `Week ${week}`;
}

function formatShortDate(isoDate) {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

function formatLongDate(isoDate) {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function addDaysToIsoDate(startDate, days) {
  const date = new Date(`${startDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return startDate;
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function getTodayDateIso() {
  return new Date().toISOString().slice(0, 10);
}

function normalizeIsoDate(value, fallback) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return fallback;
  }

  return value;
}

function buildProjectionSummaryItems({ scenario, referenceMetrics, metrics, chart }) {
  const tdee = Math.round(Number(referenceMetrics?.tdee || 0));
  const calories = Math.round(Number(scenario?.calories || 0));
  const dailyGap = calories - tdee;
  const weeklyChange = Number(metrics?.expectedWeeklyChange ?? chart?.tracks?.realistic?.averageWeeklyChange ?? 0);

  return [
    {
      key: 'tdee',
      label: 'TDEE',
      value: tdee > 0 ? `${tdee} kcal` : '—',
    },
    {
      key: 'energy-gap',
      label: Math.abs(dailyGap) < 5 ? 'Energy' : dailyGap < 0 ? 'Deficit' : 'Surplus',
      value: buildGapValue(dailyGap),
    },
    {
      key: 'average-change',
      label: buildAverageChangeLabel({ weeklyChange, goal: scenario?.goal }),
      value: buildAverageChangeValue(weeklyChange),
    },
  ];
}

function buildGapValue(dailyGap) {
  if (!Number.isFinite(dailyGap)) return '—';
  if (Math.abs(dailyGap) < 5) return 'Near maintenance';
  return `${Math.abs(Math.round(dailyGap))} kcal`;
}

function buildAverageChangeLabel({ weeklyChange, goal }) {
  if (!Number.isFinite(weeklyChange) || Math.abs(weeklyChange) <= 0.01) {
    return 'Avg change';
  }

  if (goal === 'maintain') return 'Avg change';
  return weeklyChange < 0 ? 'Avg drop' : 'Avg increase';
}

function buildAverageChangeValue(weeklyChange) {
  if (!Number.isFinite(weeklyChange)) return '—';
  const magnitude = Math.abs(roundDisplay(weeklyChange, 2));
  if (magnitude <= 0.01) return '0 kg/wk';
  return `${magnitude} kg/wk`;
}

function buildYAxisTicks(min, max, count) {
  if (count <= 1) {
    return [min, max];
  }

  const step = (max - min) / (count - 1 || 1);
  return Array.from({ length: count }, (_, index) => roundDisplay(min + step * index, 1));
}

function roundDisplay(value, decimals = 0) {
  const factor = 10 ** decimals;
  return Math.round(Number(value || 0) * factor) / factor;
}
