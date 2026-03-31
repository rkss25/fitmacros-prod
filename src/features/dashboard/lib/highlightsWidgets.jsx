import { Flame, PieChart as PieChartIcon, Wheat } from 'lucide-react';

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

function ProteinIcon({ size = 14, strokeWidth = 1.8, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M8.2 7.2c1.6-1.7 4.5-1.8 6.2-.2l2.6 2.5c1.7 1.6 1.8 4.4.2 6.1l-2.4 2.6c-1.6 1.7-4.4 1.8-6.1.2l-2.6-2.5c-1.7-1.6-1.8-4.4-.2-6.1l2.3-2.6Z" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M16.9 6.2a2.2 2.2 0 1 1 3.1 3.1l-2 2" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M18.8 4.3a1.2 1.2 0 1 1 1.7 1.7" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function AvocadoIcon({ size = 14, strokeWidth = 1.8, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 4.2c-3.8 0-6.9 3.6-6.9 8.1 0 4.2 3 7.5 6.9 7.5s6.9-3.3 6.9-7.5c0-4.5-3.1-8.1-6.9-8.1Z" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M12 9.4c-1.6 0-2.8 1.4-2.8 3.1 0 1.7 1.2 3 2.8 3s2.8-1.3 2.8-3c0-1.7-1.2-3.1-2.8-3.1Z" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M12.8 4.2c-.4-1.2.1-2.5 1.2-3.2" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
