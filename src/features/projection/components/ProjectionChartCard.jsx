import React from 'react';
import ChartMetricFooter from '../../../components/ui/ChartMetricFooter';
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

const CHART_MARGIN = { top: 4, right: 12, bottom: 4, left: 2 };
const COMPACT_CHART_MARGIN = { top: 4, right: 8, bottom: 4, left: 0 };
const CHART_SERIES = [
  { key: 'baselineWeight', label: 'Baseline', color: 'var(--projection-chart-baseline)' },
  { key: 'sustainableWeight', label: 'Sustainable', color: 'var(--projection-chart-sustainable)' },
  { key: 'adaptiveWeight', label: 'Adaptive', color: 'var(--projection-chart-adaptive)' },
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
      label: 'Start Weight',
      value: first?.adaptiveWeight ?? first?.realisticWeight ?? '—',
      unit: first?.adaptiveWeight ?? first?.realisticWeight ? 'kg' : '',
    },
    {
      key: 'target',
      label: 'Target Weight',
      value: first?.targetWeight ?? '—',
      unit: first?.targetWeight ? 'kg' : '',
    },
    {
      key: 'projected',
      label: 'Projected',
      value: latest?.adaptiveWeight ?? latest?.realisticWeight ?? '—',
      unit: latest?.adaptiveWeight ?? latest?.realisticWeight ? 'kg' : '',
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
          xAxisMinTickGap={axisMode === 'date' ? (isMobileChart ? 2 : 8) : 4}
          yAxisWidth={isMobileChart ? 36 : 34}
          tooltip={<ProjectionChartTooltip axisMode={axisMode} startDate={scenario?.startDate} />}
        >
          <ChartReferenceLine value={first?.targetWeight} color="var(--projection-chart-target)" strokeDasharray="5 5" />
          {CHART_SERIES.map((series) => (
            <ChartSeriesLine
              key={series.key}
              dataKey={series.key}
              color={series.color}
              strokeWidth={series.key === 'adaptiveWeight' ? 1.1 : 0.9}
            />
          ))}
        </ChartFrame>
      </div>

      <div className={styles.chartLegend}>
        <LegendPill label="Baseline" tone="warning" />
        <LegendPill label="Sustainable" tone="premium" />
        <LegendPill label="Adaptive" tone="success" />
        <LegendPill
          label={goal === 'maintain' ? 'Maintenance target' : 'Target line'}
          tone="accent"
        />
      </div>

      <ChartMetricFooter
        items={summaryItems}
        className={styles.summaryGrid}
        variant="chart"
      />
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

function buildXAxisTicks(points = [], { compact = false } = {}) {
  const weeks = points
    .map((point) => Number(point?.week))
    .filter((week) => Number.isFinite(week));
  const maxWeek = Math.max(...weeks, 0);

  if (maxWeek <= 0) return [0];

  const targetTickCount = compact ? 7 : maxWeek <= 14 ? 8 : maxWeek <= 28 ? 10 : 12;
  return buildEvenTicks(maxWeek, targetTickCount);
}

function buildEvenTicks(maxWeek, targetTickCount) {
  const safeTarget = Math.max(2, Math.min(Number(targetTickCount) || 7, maxWeek + 1));
  const rawTicks = [];

  for (let index = 0; index < safeTarget; index += 1) {
    rawTicks.push(Math.round((maxWeek * index) / (safeTarget - 1)));
  }

  return uniqueSortedTicks([0, ...rawTicks, maxWeek]);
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
  const dailyGap = Number(metrics?.averageDailyBalance ?? (Number(scenario?.calories || 0) - tdee));
  const weeklyChange = Number(metrics?.expectedWeeklyChange ?? chart?.tracks?.adaptive?.averageWeeklyChange ?? chart?.tracks?.realistic?.averageWeeklyChange ?? 0);

  return [
    {
      key: 'tdee',
      label: 'TDEE',
      value: tdee > 0 ? tdee : '—',
      unit: tdee > 0 ? 'kcal' : '',
    },
    {
      key: 'energy-gap',
      label: 'Balance',
      ...buildGapValue(dailyGap),
    },
    {
      key: 'average-change',
      label: 'Weight',
      ...buildAverageChangeValue(weeklyChange),
    },
  ];
}

function buildGapValue(dailyGap) {
  if (!Number.isFinite(dailyGap)) return { value: '—', unit: '' };
  const roundedGap = Math.round(dailyGap);
  if (Math.abs(roundedGap) < 5) return { value: '0', unit: 'kcal' };
  return { value: formatSignedNumber(roundedGap), unit: 'kcal' };
}

function buildAverageChangeValue(weeklyChange) {
  if (!Number.isFinite(weeklyChange)) return { value: '—', unit: '' };
  const roundedChange = roundDisplay(weeklyChange, 2);
  if (Math.abs(roundedChange) <= 0.01) return { value: '0', unit: 'kg/wk' };
  return { value: formatSignedNumber(roundedChange), unit: 'kg/wk' };
}

function formatSignedNumber(value) {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) return '0';
  if (numericValue > 0) return `+${numericValue}`;
  return String(numericValue);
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
