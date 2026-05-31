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

const CHART_MARGIN = { top: 8, right: 14, bottom: 6, left: -10 };
const CHART_HEIGHT = 286;
const COMPACT_CHART_HEIGHT = 190;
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
  const xAxisTicks = buildXAxisTicks(chart.points);
  const data = chart.points.map((point) => ({
    ...point,
    label: point.week === 0 ? '0' : String(point.week),
  }));
  const chartDescription = buildProjectionSummaryText({ scenario, referenceMetrics, metrics, chart });

  return (
    <ChartCardFrame
      title={title}
      description={chartDescription}
      footerItems={footerItems}
      actions={
        onOpenDetailedReport ? (
          <IconButton
            icon={appIcons.projection.report}
            onClick={onOpenDetailedReport}
            title="Open detailed report"
            aria-label="Open detailed report"
            size={16}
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
      <div className={styles.chartSurface}>
        <ChartFrame
          data={data}
          ticks={ticks}
          domain={[chart.yMin, chart.yMax]}
          margin={CHART_MARGIN}
          height={compact ? COMPACT_CHART_HEIGHT : CHART_HEIGHT}
          xAxisTicks={xAxisTicks}
          tooltip={<ProjectionChartTooltip />}
        >
          <ChartReferenceLine value={first?.targetWeight} color="var(--projection-chart-target)" strokeDasharray="5 5" />
          {CHART_SERIES.map((series) => (
            <ChartSeriesLine
              key={series.key}
              dataKey={series.key}
              color={series.color}
              strokeWidth={series.key === 'realisticWeight' ? 1.55 : 1.15}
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
    </ChartCardFrame>
  );
}

function ProjectionChartTooltip({ active, payload, label }) {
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
      <ChartTooltipLabel>{label === '0' ? 'Now' : `Week ${label}`}</ChartTooltipLabel>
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


function buildXAxisTicks(points = []) {
  const weeks = points
    .map((point) => Number(point?.week))
    .filter((week) => Number.isFinite(week));
  const maxWeek = Math.max(...weeks, 0);

  if (maxWeek <= 0) return ['0'];

  const step = maxWeek <= 8 ? 1 : maxWeek <= 14 ? 2 : maxWeek <= 28 ? 4 : 8;
  const tickWeeks = [];
  for (let week = 0; week <= maxWeek; week += step) {
    tickWeeks.push(String(week));
  }
  const finalLabel = String(maxWeek);
  if (!tickWeeks.includes(finalLabel)) {
    tickWeeks.push(finalLabel);
  }

  return tickWeeks;
}

function buildProjectionSummaryText({ scenario, referenceMetrics, metrics, chart }) {
  const tdee = Math.round(Number(referenceMetrics?.tdee || 0));
  const calories = Math.round(Number(scenario?.calories || 0));
  const dailyGap = calories - tdee;
  const weeklyChange = Number(metrics?.expectedWeeklyChange ?? chart?.tracks?.realistic?.averageWeeklyChange ?? 0);
  const tdeeText = tdee > 0 ? `TDEE ${tdee} kcal` : '';
  const gapText = buildGapText(dailyGap);
  const averageText = buildAverageChangeText({ weeklyChange, goal: scenario?.goal });

  return [tdeeText, gapText, averageText].filter(Boolean).join(' · ');
}

function buildGapText(dailyGap) {
  if (!Number.isFinite(dailyGap)) return '';
  if (Math.abs(dailyGap) < 5) return 'Near maintenance';
  const label = dailyGap < 0 ? 'Deficit' : 'Surplus';
  return `${label} ${Math.abs(Math.round(dailyGap))} kcal`;
}

function buildAverageChangeText({ weeklyChange, goal }) {
  if (!Number.isFinite(weeklyChange)) return '';
  const magnitude = Math.abs(roundDisplay(weeklyChange, 2));
  if (magnitude <= 0.01) return 'Avg change 0 kg/wk';
  if (goal === 'maintain') return `Avg change ${roundDisplay(weeklyChange, 2)} kg/wk`;
  const label = weeklyChange < 0 ? 'Avg drop' : 'Avg increase';
  return `${label} ${magnitude} kg/wk`;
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
