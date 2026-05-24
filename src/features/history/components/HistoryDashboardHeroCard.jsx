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

const CHART_HEIGHT = 206;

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
    <Card variant="hero" padding="var(--space-5)" className={styles.card}>
      <div className={styles.dateRow}>
        <span className={styles.dateText}>{title}</span>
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

      <div className={styles.energyRow} aria-label="History summary">
        <SideMetric
          icon={appIcons.dashboard.eaten}
          iconClassName={styles.eatenIcon}
          label="Eaten"
          value={summary.eatenCalories}
          unit="kcal"
        />

        <div className={styles.chartFrame} aria-label="Calories and macros chart">
          {hasChartData ? (
            <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
              <BarChart
                data={chartData}
                margin={{ top: 16, right: 6, bottom: 0, left: -16 }}
                barGap={2}
                barCategoryGap="34%"
              >
                <CartesianGrid
                  vertical={false}
                  stroke="color-mix(in srgb, var(--divider) 54%, transparent)"
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  interval="preserveStartEnd"
                  tick={{ fontSize: 10, fill: 'var(--text-muted-ui)', fontFamily: 'inherit' }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickCount={3}
                  tick={{ fontSize: 10, fill: 'var(--text-muted-ui)', fontFamily: 'inherit' }}
                />
                <Tooltip
                  content={<HistoryHeroTooltip />}
                  cursor={{ fill: 'color-mix(in srgb, var(--text) 7%, transparent)' }}
                />
                <Bar
                  dataKey="fatKcal"
                  stackId="macro"
                  fill="var(--macro-fat)"
                  radius={[5, 5, 0, 0]}
                  isAnimationActive
                  animationDuration={620}
                />
                <Bar
                  dataKey="carbsKcal"
                  stackId="macro"
                  fill="var(--macro-carbs)"
                  radius={[5, 5, 0, 0]}
                  isAnimationActive
                  animationDuration={620}
                />
                <Bar
                  dataKey="proteinKcal"
                  stackId="macro"
                  fill="var(--macro-protein)"
                  radius={[5, 5, 0, 0]}
                  isAnimationActive
                  animationDuration={620}
                />
                <Line
                  type="monotone"
                  dataKey="kcal"
                  stroke="var(--macro-calories)"
                  strokeWidth={2.35}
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

        <SideMetric
          icon={appIcons.dashboard.burned}
          iconClassName={styles.burnedIcon}
          label="Burned"
          value={summary.burnedCalories || 0}
          unit="kcal"
        />
      </div>

      <div className={styles.divider} aria-hidden="true" />

      <div className={styles.macroGrid} aria-label="History macro totals">
        <MacroMetric label="Protein" value={summary.proteinG} color="var(--macro-protein)" />
        <MacroMetric label="Carbs" value={summary.carbsG} color="var(--macro-carbs)" />
        <MacroMetric label="Fats" value={summary.fatG} color="var(--macro-fat)" />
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

function SideMetric({ icon: Icon, iconClassName = '', label, value, unit }) {
  return (
    <div className={styles.sideMetric}>
      <span className={styles.sideLabel}>
        <Icon className={iconClassName} size={13} strokeWidth={2.85} aria-hidden="true" />
        <span>{label}</span>
      </span>
      <span className={styles.sideValue}>{formatHeroNumber(value)}</span>
      <span className={styles.sideUnit}>{unit}</span>
    </div>
  );
}

function MacroMetric({ label, value, color }) {
  return (
    <div className={styles.macroItem}>
      <span className={styles.macroValue} style={{ '--history-macro-color': color }}>
        {formatHeroNumber(value)}
      </span>
      <span className={styles.macroTarget}>g</span>
      <span className={styles.macroLabel}>{label}</span>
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
    proteinG: Math.round(totals.proteinG),
    carbsG: Math.round(totals.carbsG),
    fatG: Math.round(totals.fatG),
  };
}

function formatHeroNumber(value) {
  const wholeValue = Math.max(Math.round(Number(value || 0)), 0);

  if (wholeValue >= 10000) {
    const compactValue = wholeValue / 1000;
    const precision = wholeValue >= 100000 || wholeValue % 1000 === 0 ? 0 : 1;

    return `${compactValue.toFixed(precision).replace(/\.0$/, '')}K`;
  }

  return wholeValue.toLocaleString('en-US');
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
