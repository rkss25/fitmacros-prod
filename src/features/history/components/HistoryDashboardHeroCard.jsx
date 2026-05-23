import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import ActionMenu from '../../../components/ui/ActionMenu';
import Card from '../../../components/ui/Card';
import IconButton from '../../../components/ui/IconButton';
import { appIcons } from '../../../components/ui/appIcons';
import { normalizeDayTotals } from '../../../domain/dailyLogs';
import { formatValueWithUnit } from '../../../lib/utils/format';

import styles from './HistoryDashboardHeroCard.module.css';

const KCAL_PER_GRAM = {
  protein: 4,
  carbs: 4,
  fat: 9,
};

const CHART_HEIGHT = 164;

export default function HistoryDashboardHeroCard({
  title = '',
  chartDays = [],
  summaryDays = [],
  activeTarget = null,
  actionMenuOpen = false,
  onActionMenuOpenChange,
  onAdjust,
  adjustDisabled = false,
  adjustDescription = 'Add or edit an adjustment within this range.',
}) {
  const chartData = useMemo(() => buildChartData(chartDays), [chartDays]);
  const summary = useMemo(
    () => buildSummary(summaryDays, activeTarget),
    [activeTarget, summaryDays]
  );
  const hasChartData = chartData.some((item) => item.kcal > 0);

  return (
    <Card variant="hero" padding="14px" className={styles.card}>
      <div className={styles.header}>
        <div className={styles.headerSpacer} aria-hidden="true" />
        <h2 className={styles.rangeTitle}>{title}</h2>
        <ActionMenu
          open={actionMenuOpen}
          onOpenChange={onActionMenuOpenChange}
          triggerTitle="Open history actions"
          panelWidth={224}
          renderTrigger={({ open, toggle, title: triggerTitle }) => (
            <IconButton
              icon={appIcons.actions.menu}
              onClick={toggle}
              active={open}
              title={triggerTitle}
              aria-label={triggerTitle}
              size={18}
              strokeWidth={2.2}
              surface="always"
              highlight="hover"
              className={styles.menuButton}
            />
          )}
          items={[
            {
              key: 'adjust-history-day',
              icon: appIcons.history.adjustment,
              label: 'Adjust day',
              description: adjustDescription,
              disabled: adjustDisabled,
              onSelect: onAdjust,
            },
          ]}
        />
      </div>

      <div className={styles.metrics} aria-label="History summary">
        <HistoryMetric
          icon={appIcons.dashboard.eaten}
          label="Eaten"
          value={formatValueWithUnit(summary.eatenCalories, 'kcal')}
          tone="calories"
        />
        <HistoryMetric
          icon={appIcons.dashboard.burned}
          label="Burned"
          value={summary.burnedCalories > 0 ? formatValueWithUnit(summary.burnedCalories, 'kcal') : '—'}
          tone="burned"
        />
        <HistoryMetric
          icon={appIcons.history.macros}
          label="Macros"
          value={summary.macroSummary}
          tone="macros"
        />
      </div>

      <div className={styles.chartFrame} aria-label="Calories and macros chart">
        {hasChartData ? (
          <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 8, bottom: 0, left: -24 }}
              barGap={2}
              barCategoryGap="32%"
            >
              <CartesianGrid
                vertical={false}
                stroke="color-mix(in srgb, var(--text) 7%, transparent)"
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
                tick={{ fontSize: 9, fill: 'var(--text-muted)', fontFamily: 'inherit' }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tickCount={3}
                tick={{ fontSize: 9, fill: 'var(--text-muted)', fontFamily: 'inherit' }}
              />
              <Tooltip
                content={<HistoryHeroTooltip />}
                cursor={{ fill: 'color-mix(in srgb, var(--text) 8%, transparent)' }}
              />
              <Bar dataKey="fatKcal" stackId="macro" fill="var(--macro-fat)" radius={[4, 4, 0, 0]} isAnimationActive animationDuration={620} />
              <Bar dataKey="carbsKcal" stackId="macro" fill="var(--macro-carbs)" radius={[4, 4, 0, 0]} isAnimationActive animationDuration={620} />
              <Bar dataKey="proteinKcal" stackId="macro" fill="var(--macro-protein)" radius={[4, 4, 0, 0]} isAnimationActive animationDuration={620} />
              <Line
                type="monotone"
                dataKey="kcal"
                stroke="var(--macro-calories)"
                strokeWidth={2.25}
                dot={false}
                activeDot={{ r: 3, fill: 'var(--macro-calories)', strokeWidth: 0 }}
                isAnimationActive
                animationDuration={620}
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className={styles.emptyChart}>No logged data in this range yet.</div>
        )}
      </div>

      <div className={styles.legend} aria-label="Chart legend">
        <LegendItem color="var(--macro-protein)" label="Protein" />
        <LegendItem color="var(--macro-carbs)" label="Carbs" />
        <LegendItem color="var(--macro-fat)" label="Fat" />
        <LegendItem color="var(--macro-calories)" label="Kcal" line />
      </div>
    </Card>
  );
}

function HistoryMetric({ icon: Icon, label, value, tone }) {
  return (
    <div className={styles.metric} data-tone={tone}>
      <span className={styles.metricIcon} aria-hidden="true">
        <Icon size={13} strokeWidth={2.85} />
      </span>
      <span className={styles.metricCopy}>
        <span className={styles.metricLabel}>{label}</span>
        <span className={styles.metricValue}>{value}</span>
      </span>
    </div>
  );
}

function LegendItem({ color, label, line = false }) {
  return (
    <span className={styles.legendItem}>
      <span
        className={[styles.legendMark, line ? styles.legendMarkLine : '']
          .filter(Boolean)
          .join(' ')}
        style={{ '--history-legend-color': color }}
        aria-hidden="true"
      />
      <span>{label}</span>
    </span>
  );
}

function HistoryHeroTooltip({ active, payload }) {
  if (!active || !payload?.length) {
    return null;
  }

  const point = payload[0]?.payload;
  if (!point) {
    return null;
  }

  return (
    <div className={styles.tooltip}>
      <div className={styles.tooltipLabel}>{point.tooltipLabel || point.dayId}</div>
      <TooltipRow color="var(--macro-calories)" label="Calories" value={`${point.kcal} kcal`} />
      <TooltipRow color="var(--macro-protein)" label="Protein" value={`${point.proteinG}g`} />
      <TooltipRow color="var(--macro-carbs)" label="Carbs" value={`${point.carbsG}g`} />
      <TooltipRow color="var(--macro-fat)" label="Fat" value={`${point.fatG}g`} />
    </div>
  );
}

function TooltipRow({ color, label, value }) {
  return (
    <div className={styles.tooltipRow}>
      <span className={styles.tooltipDot} style={{ '--history-tooltip-color': color }} />
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function buildChartData(days = []) {
  return (Array.isArray(days) ? days : [])
    .slice()
    .sort((left, right) => String(left?.dayId || '').localeCompare(String(right?.dayId || '')))
    .map((day) => {
      const totals = normalizeDayTotals(day?.totals || {});
      return {
        dayId: day.dayId,
        label: formatChartLabel(day.dayId),
        tooltipLabel: formatTooltipLabel(day.dayId),
        kcal: Math.round(totals.kcal),
        proteinG: Math.round(totals.proteinG),
        carbsG: Math.round(totals.carbsG),
        fatG: Math.round(totals.fatG),
        proteinKcal: Math.round(totals.proteinG * KCAL_PER_GRAM.protein),
        carbsKcal: Math.round(totals.carbsG * KCAL_PER_GRAM.carbs),
        fatKcal: Math.round(totals.fatG * KCAL_PER_GRAM.fat),
      };
    });
}

function buildSummary(days = [], activeTarget = null) {
  const safeDays = Array.isArray(days) ? days : [];
  const totals = safeDays.reduce(
    (sum, day) => {
      const normalizedTotals = normalizeDayTotals(day?.totals || {});
      return {
        kcal: sum.kcal + normalizedTotals.kcal,
        proteinG: sum.proteinG + normalizedTotals.proteinG,
        carbsG: sum.carbsG + normalizedTotals.carbsG,
        fatG: sum.fatG + normalizedTotals.fatG,
      };
    },
    { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 }
  );
  const dayCount = safeDays.length || 0;
  const burnedPerDay = Number(activeTarget?.tdee || activeTarget?.kcal || 0);

  return {
    eatenCalories: Math.round(totals.kcal),
    burnedCalories: burnedPerDay > 0 && dayCount > 0 ? Math.round(burnedPerDay * dayCount) : 0,
    macroSummary: [
      `${formatValueWithUnit(totals.proteinG, 'g')} P`,
      `${formatValueWithUnit(totals.carbsG, 'g')} C`,
      `${formatValueWithUnit(totals.fatG, 'g')} F`,
    ].join(' · '),
  };
}

function formatChartLabel(dayId) {
  const [, , day] = String(dayId || '').split('-');
  return day || '';
}

function formatTooltipLabel(dayId) {
  const date = new Date(`${dayId}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return String(dayId || '');
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
