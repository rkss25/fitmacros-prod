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
import { buildProjectionChartPresentationModel } from '../../../lib/charts/chartPresentationModel';

import styles from './ProjectionChartCard.module.css';

const CHART_MARGIN = { top: 4, right: 12, bottom: 4, left: 2 };
const COMPACT_CHART_MARGIN = { top: 4, right: 8, bottom: 4, left: 0 };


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
      value: first?.realisticWeight ?? '—',
      unit: first?.realisticWeight ? 'kg' : '',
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
      unit: (latest?.adaptiveWeight ?? latest?.realisticWeight) ? 'kg' : '',
    },
  ];

  const data = buildChartData(chart.points);
  const chartModel = buildProjectionChartPresentationModel({ chart, scenario, compact: compact || isMobileChart });
  const axisMode = chartModel.xAxisMode || 'week';
  const xAxisTicks = chartModel.xAxisTicks || [];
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
            variant="plain"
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
          ticks={chartModel.ticks}
          domain={chartModel.domain}
          margin={compact ? COMPACT_CHART_MARGIN : CHART_MARGIN}
          height={resolveChartHeight({ compact, isMobileChart })}
          xAxisTicks={xAxisTicks}
          xAxisDataKey="week"
          xAxisTickFormatter={(value) => formatAxisTick(value, axisMode, scenario?.startDate)}
          xAxisHeight={axisMode === 'date' ? 34 : 28}
          xAxisTickMargin={8}
          xAxisMinTickGap={axisMode === 'date' ? (isMobileChart ? 2 : 8) : 4}
          yAxisWidth={isMobileChart ? 36 : 34}
          tooltip={<ProjectionChartTooltip axisMode={axisMode} startDate={scenario?.startDate} series={chartModel.series} />}
        >
          {chartModel.referenceLines.map((line, index) => (
            <ChartReferenceLine
              key={`${line.label || 'reference'}-${index}`}
              value={line.value}
              color={getProjectionWebToneColor(line.tone)}
              strokeDasharray={line.dashed ? '5 5' : undefined}
            />
          ))}
          {chartModel.series.map((series) => (
            <ChartSeriesLine
              key={series.key}
              dataKey={series.key}
              color={getProjectionWebToneColor(series.tone)}
              strokeWidth={series.strokeWidth || 1}
            />
          ))}
        </ChartFrame>
      </div>

      <div className={styles.chartLegend}>
        <LegendPill label="Baseline" tone="baseline" />
        <LegendPill label="Sustainable" tone="sustainable" />
        <LegendPill label="Adaptive" tone="adaptive" />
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


function getProjectionWebToneColor(tone) {
  if (tone === 'baseline') return 'var(--projection-chart-baseline)';
  if (tone === 'sustainable') return 'var(--projection-chart-sustainable)';
  if (tone === 'adaptive') return 'var(--projection-chart-adaptive)';
  if (tone === 'target') return 'var(--projection-chart-target)';
  return 'var(--text-muted)';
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

function ProjectionChartTooltip({ active, payload, label, axisMode, startDate, series = [] }) {
  if (!active || !payload?.length) {
    return null;
  }

  const rows = series.map((seriesItem) => {
    const match = payload.find((item) => item.dataKey === seriesItem.key);
    return match
      ? {
          ...seriesItem,
          color: getProjectionWebToneColor(seriesItem.tone),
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
    tone === 'baseline'
      ? styles.legendBaseline
      : tone === 'sustainable'
      ? styles.legendSustainable
      : tone === 'adaptive'
      ? styles.legendAdaptive
      : styles.legendAccent;

  return <div className={[styles.legendPill, toneClass].join(' ')}>{label}</div>;
}


function buildChartData(points = []) {
  return points.map((point) => ({
    ...point,
    week: Number(point?.week || 0),
    label: String(Number(point?.week || 0)),
  }));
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
  const weeklyChange = Number(metrics?.expectedWeeklyChange ?? chart?.tracks?.realistic?.averageWeeklyChange ?? 0);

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

function roundDisplay(value, decimals = 0) {
  const factor = 10 ** decimals;
  return Math.round(Number(value || 0) * factor) / factor;
}
