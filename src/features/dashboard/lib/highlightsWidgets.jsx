import { Flame, PieChart as PieChartIcon, Wheat } from 'lucide-react';
import { AvocadoIcon, ProteinIcon } from './highlightsWidgetIcons';

const IDENTITY_COLORS = Object.freeze({
  kcal: '#FB923C',
  protein: '#60A5FA',
  carbs: '#58B368',
  fat: '#F5C542',
});

const STATE_COLORS = Object.freeze({
  onTrack: 'var(--success, #22c55e)',
  close: 'var(--warning, #eab308)',
  under: '#f59e0b',
  over: 'var(--danger-strong, #dc2626)',
  neutral: 'var(--text-soft-ui, #6b7280)',
});

export const highlightsWidgetCatalog = Object.freeze([
  { key: 'calories', label: 'Calories', metricKey: 'kcal', unit: 'kcal', icon: Flame },
  { key: 'protein', label: 'Protein', metricKey: 'proteinG', unit: 'g', icon: ProteinIcon },
  { key: 'carbs', label: 'Carbs', metricKey: 'carbsG', unit: 'g', icon: Wheat },
  { key: 'fat', label: 'Fat', metricKey: 'fatG', unit: 'g', icon: AvocadoIcon },
  { key: 'macro-split', label: 'Macro Split', metricKey: null, unit: '', icon: PieChartIcon },
]);

export function getDefaultHighlightsWidgetKeys() {
  return highlightsWidgetCatalog.map((widget) => widget.key);
}

export function buildHighlightsWidgetModels({ todayTotals = {}, activeTarget = {} }) {
  return highlightsWidgetCatalog.map((widget) => {
    if (widget.key === 'macro-split') {
      return buildMacroSplitWidget(widget, todayTotals);
    }

    return buildProgressWidget(widget, todayTotals, activeTarget);
  });
}

function buildProgressWidget(widget, todayTotals, activeTarget) {
  const actual = Number(todayTotals?.[widget.metricKey] || 0);
  const goal = Number(activeTarget?.[widget.metricKey] || 0);
  const remaining = Math.max(goal - actual, 0);
  const excess = Math.max(actual - goal, 0);
  const clampedConsumed = goal > 0 ? Math.min(actual, goal) : 0;
  const chartSegments =
    goal > 0
      ? excess > 0
        ? [
            { name: 'Goal', value: Math.max(goal, 0), color: widgetColor(widget.key) },
            { name: 'Excess', value: Math.max(excess, 0), color: 'color-mix(in srgb, var(--danger-strong, #dc2626) 72%, white)' },
          ]
        : [
            { name: 'Consumed', value: Math.max(clampedConsumed, 0), color: widgetColor(widget.key) },
            { name: 'Remaining', value: Math.max(remaining, 0), color: 'var(--divider, #e5e7eb)' },
          ]
      : [
          { name: 'Consumed', value: Math.max(actual, 0), color: widgetColor(widget.key) },
          { name: 'Remaining', value: Math.max(Math.max(actual, 1) - actual, 0), color: 'var(--divider, #e5e7eb)' },
        ];

  const status = getProgressStatus({ actual, goal });
  const unit = widget.unit;

  return {
    key: widget.key,
    type: 'progress',
    label: widget.label,
    icon: widget.icon,
    color: widgetColor(widget.key),
    badgeText: status.label,
    badgeColor: status.color,
    chartSegments,
    primaryText: `${formatMetricValue(actual, unit)} / ${formatMetricValue(goal, unit)}`,
    secondaryText:
      excess > 0
        ? `+${formatMetricValue(excess, unit)} excess`
        : `${formatMetricValue(remaining, unit)} remaining`,
  };
}

function buildMacroSplitWidget(widget, todayTotals) {
  const proteinCalories = Math.max(Number(todayTotals?.proteinG || 0) * 4, 0);
  const carbsCalories = Math.max(Number(todayTotals?.carbsG || 0) * 4, 0);
  const fatCalories = Math.max(Number(todayTotals?.fatG || 0) * 9, 0);
  const totalCalories = proteinCalories + carbsCalories + fatCalories;

  const safeTotal = totalCalories > 0 ? totalCalories : 1;
  const proteinPercent = Math.round((proteinCalories / safeTotal) * 100);
  const carbsPercent = Math.round((carbsCalories / safeTotal) * 100);
  const fatPercent = Math.round((fatCalories / safeTotal) * 100);

  const chartSegments =
    totalCalories > 0
      ? [
          { name: 'Protein', value: proteinCalories, color: IDENTITY_COLORS.protein },
          { name: 'Carbs', value: carbsCalories, color: IDENTITY_COLORS.carbs },
          { name: 'Fat', value: fatCalories, color: IDENTITY_COLORS.fat },
        ]
      : [{ name: 'Empty', value: 1, color: 'var(--divider, #e5e7eb)' }];

  return {
    key: widget.key,
    type: 'macro-split',
    label: widget.label,
    icon: widget.icon,
    color: 'var(--text-secondary, #6b7280)',
    badgeText: 'Split',
    badgeColor: 'var(--text-soft-ui, #6b7280)',
    chartSegments,
    primaryText: `${proteinPercent}% P • ${carbsPercent}% C • ${fatPercent}% F`,
    secondaryText: `${formatMetricValue(totalCalories, 'kcal')}`,
  };
}

function widgetColor(key) {
  if (key === 'calories') return IDENTITY_COLORS.kcal;
  if (key === 'protein') return IDENTITY_COLORS.protein;
  if (key === 'carbs') return IDENTITY_COLORS.carbs;
  if (key === 'fat') return IDENTITY_COLORS.fat;
  return 'var(--text-secondary, #6b7280)';
}

function getProgressStatus({ actual, goal }) {
  if (goal <= 0) {
    return { label: 'No goal', color: STATE_COLORS.neutral };
  }

  if (actual > goal) {
    return { label: 'Over', color: STATE_COLORS.over };
  }

  const ratio = actual / goal;

  if (ratio >= 0.9) {
    return { label: 'On track', color: STATE_COLORS.onTrack };
  }

  if (ratio >= 0.75) {
    return { label: 'Close', color: STATE_COLORS.close };
  }

  return { label: 'Under', color: STATE_COLORS.under };
}

function formatMetricValue(value, unit) {
  const safeValue = Math.round(Number(value || 0));
  return `${safeValue}${unit}`;
}
