import { createElement } from 'react';
import { DASHBOARD_CHART_COLORS } from './chartTheme';
import {
  Flame,
  Wheat,
  PieChart as PieChartIcon,
} from 'lucide-react';

function createSvgIcon({ size, strokeWidth, restProps, paths }) {
  return createElement(
    'svg',
    {
      xmlns: 'http://www.w3.org/2000/svg',
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      'aria-hidden': 'true',
      focusable: 'false',
      ...restProps,
    },
    ...paths.map((d, index) => createElement('path', { key: index, d }))
  );
}

function ChickenLegIcon({ size = 14, strokeWidth = 2, ...restProps }) {
  return createSvgIcon({
    size,
    strokeWidth,
    restProps,
    paths: [
      'M14.7 4.8a4.6 4.6 0 0 1 4.5 4.8c0 2.1-1 4.3-2.7 6L13 19.1a5 5 0 0 1-7-7l3.5-3.5c1.7-1.7 3.8-2.7 5.2-2.7Z',
      'm5.1 18.9-1.5 1.5',
      'm6.7 20.5-1.6-1.6',
      'm7.2 17.3-1.6-1.6',
    ],
  });
}

function AvocadoIcon({ size = 14, strokeWidth = 2, ...restProps }) {
  return createSvgIcon({
    size,
    strokeWidth,
    restProps,
    paths: [
      'M12 3.7c4.1 0 7.1 3.4 7.1 7.6 0 5.4-3.6 8.9-7.1 8.9s-7.1-3.5-7.1-8.9c0-4.2 3-7.6 7.1-7.6Z',
      'M12 8.4c1.5 0 2.8 1.3 2.8 3 0 1.8-1.3 3.3-2.8 3.3s-2.8-1.5-2.8-3.3c0-1.7 1.3-3 2.8-3Z',
      'M12 3.7c0-1 .5-1.9 1.3-2.4',
    ],
  });
}

export const DASHBOARD_HIGHLIGHT_WIDGET_LIMIT = 8;
export const DASHBOARD_HIGHLIGHT_STORAGE_KEY = 'dashboard-highlight-widgets';

export const HIGHLIGHT_IDENTITY_COLORS = Object.freeze({
  calories: DASHBOARD_CHART_COLORS.calories,
  protein: DASHBOARD_CHART_COLORS.protein,
  carbs: DASHBOARD_CHART_COLORS.carbs,
  fat: DASHBOARD_CHART_COLORS.fat,
});

export const HIGHLIGHT_WIDGET_CATALOG = Object.freeze([
  {
    id: 'calories-progress',
    label: 'Calories',
    metricKey: 'kcal',
    type: 'progress',
    unit: 'kcal',
    color: HIGHLIGHT_IDENTITY_COLORS.calories,
    icon: Flame,
  },
  {
    id: 'protein-progress',
    label: 'Protein',
    metricKey: 'proteinG',
    type: 'progress',
    unit: 'g',
    color: HIGHLIGHT_IDENTITY_COLORS.protein,
    icon: ChickenLegIcon,
  },
  {
    id: 'carbs-progress',
    label: 'Carbs',
    metricKey: 'carbsG',
    type: 'progress',
    unit: 'g',
    color: HIGHLIGHT_IDENTITY_COLORS.carbs,
    icon: Wheat,
  },
  {
    id: 'fat-progress',
    label: 'Fat',
    metricKey: 'fatG',
    type: 'progress',
    unit: 'g',
    color: HIGHLIGHT_IDENTITY_COLORS.fat,
    icon: AvocadoIcon,
  },
  {
    id: 'macro-split',
    label: 'Macro Split',
    type: 'composition',
    color: 'var(--text-secondary)',
    icon: PieChartIcon,
  },
]);

export const DEFAULT_ACTIVE_HIGHLIGHT_WIDGET_IDS = Object.freeze(
  HIGHLIGHT_WIDGET_CATALOG.map((widget) => widget.id)
);

const MINIMUM_ACTIVE_HIGHLIGHT_WIDGET_IDS = Object.freeze([
  DEFAULT_ACTIVE_HIGHLIGHT_WIDGET_IDS[0],
]);

const WIDGET_LOOKUP = new Map(
  HIGHLIGHT_WIDGET_CATALOG.map((widget) => [widget.id, widget])
);

function normalizeNumber(value) {
  const numericValue = Number(value || 0);
  return Number.isFinite(numericValue) ? numericValue : 0;
}

export function sanitizeActiveHighlightWidgetIds(ids) {
  const rawIds = Array.isArray(ids) ? ids : DEFAULT_ACTIVE_HIGHLIGHT_WIDGET_IDS;
  const uniqueIds = [];

  for (const id of rawIds) {
    if (!WIDGET_LOOKUP.has(id)) {
      continue;
    }

    if (uniqueIds.includes(id)) {
      continue;
    }

    uniqueIds.push(id);

    if (uniqueIds.length >= DASHBOARD_HIGHLIGHT_WIDGET_LIMIT) {
      break;
    }
  }

  return uniqueIds.length ? uniqueIds : [...MINIMUM_ACTIVE_HIGHLIGHT_WIDGET_IDS];
}

export function getHighlightWidgetCatalog() {
  return HIGHLIGHT_WIDGET_CATALOG.map((widget) => ({ ...widget }));
}

export function getHighlightWidgetById(id) {
  const widget = WIDGET_LOOKUP.get(id);
  return widget ? { ...widget } : null;
}

export function getHighlightProgressTone({ actual, goal }) {
  const safeActual = normalizeNumber(actual);
  const safeGoal = normalizeNumber(goal);

  if (safeGoal <= 0) {
    return {
      label: 'No goal',
      color: 'var(--text-muted)',
      background: 'color-mix(in srgb, var(--text-muted-ui) 10%, var(--surface))',
      borderColor: 'color-mix(in srgb, var(--text-muted-ui) 18%, var(--divider))',
    };
  }

  const deviationRatio = Math.abs(safeActual - safeGoal) / safeGoal;

  if (safeActual > safeGoal) {
    return {
      label: 'Over',
      color: 'var(--danger, #ef4444)',
      background: 'color-mix(in srgb, var(--danger) 12%, var(--surface))',
      borderColor: 'color-mix(in srgb, var(--danger) 18%, var(--divider))',
    };
  }

  if (deviationRatio <= 0.05) {
    return {
      label: 'On track',
      color: 'var(--success, #16a34a)',
      background: 'color-mix(in srgb, var(--success) 12%, var(--surface))',
      borderColor: 'color-mix(in srgb, var(--success) 18%, var(--divider))',
    };
  }

  if (deviationRatio <= 0.15) {
    return {
      label: 'Close',
      color: 'var(--warning, #eab308)',
      background: 'color-mix(in srgb, var(--warning) 12%, var(--surface))',
      borderColor: 'color-mix(in srgb, var(--warning) 18%, var(--divider))',
    };
  }

  return {
    label: 'Under',
    color: 'var(--warning, #eab308)',
    background: 'color-mix(in srgb, var(--warning) 12%, var(--surface))',
    borderColor: 'color-mix(in srgb, var(--warning) 18%, var(--divider))',
  };
}

export function createProgressHighlightWidget(widget, totals = {}, target = {}) {
  const actual = normalizeNumber(totals?.[widget.metricKey]);
  const goal = normalizeNumber(target?.[widget.metricKey]);
  const remaining = Math.max(goal - actual, 0);
  const excess = Math.max(actual - goal, 0);
  const tone = getHighlightProgressTone({ actual, goal });

  const chartSegments =
    goal <= 0
      ? [
          {
            key: 'consumed',
            value: actual > 0 ? actual : 1,
            fill: widget.color,
            opacity: actual > 0 ? 1 : 0.26,
          },
        ]
      : actual <= goal
        ? [
            {
              key: 'consumed',
              value: Math.max(actual, 0.0001),
              fill: widget.color,
              opacity: 1,
            },
            {
              key: 'remaining',
              value: Math.max(goal - actual, 0.0001),
              fill: DASHBOARD_CHART_COLORS.emptyTrack,
              opacity: 1,
            },
          ]
        : [
            {
              key: 'goal',
              value: Math.max(goal, 0.0001),
              fill: widget.color,
              opacity: 0.42,
            },
            {
              key: 'excess',
              value: Math.max(excess, 0.0001),
              fill: widget.color,
              opacity: 1,
            },
          ];

  const detailLine = `${formatCompactNumber(actual)}${widget.unit} / ${formatCompactNumber(goal)}${widget.unit}`;
  const summaryLine =
    goal <= 0
      ? 'Set a goal to track progress'
      : excess > 0
        ? `+${formatCompactNumber(excess)}${widget.unit} excess`
        : `${formatCompactNumber(remaining)}${widget.unit} remaining`;

  return {
    ...widget,
    actual,
    goal,
    remaining,
    excess,
    badge: tone,
    chartSegments,
    detailLine,
    summaryLine,
  };
}

export function createMacroSplitHighlightWidget(widget, totals = {}) {
  const proteinCalories = normalizeNumber(totals?.proteinG) * 4;
  const carbsCalories = normalizeNumber(totals?.carbsG) * 4;
  const fatCalories = normalizeNumber(totals?.fatG) * 9;
  const totalCalories = proteinCalories + carbsCalories + fatCalories;

  const chartSegments = [
    {
      key: 'protein',
      label: 'Protein',
      value: proteinCalories,
      fill: HIGHLIGHT_IDENTITY_COLORS.protein,
      opacity: 1,
    },
    {
      key: 'carbs',
      label: 'Carbs',
      value: carbsCalories,
      fill: HIGHLIGHT_IDENTITY_COLORS.carbs,
      opacity: 1,
    },
    {
      key: 'fat',
      label: 'Fat',
      value: fatCalories,
      fill: HIGHLIGHT_IDENTITY_COLORS.fat,
      opacity: 1,
    },
  ].map((segment) => ({
    ...segment,
    value: totalCalories > 0 ? segment.value : 1,
    opacity: totalCalories > 0 ? 1 : 0.22,
  }));

  const percentages = totalCalories > 0
    ? {
        protein: Math.round((proteinCalories / totalCalories) * 100),
        carbs: Math.round((carbsCalories / totalCalories) * 100),
        fat: Math.round((fatCalories / totalCalories) * 100),
      }
    : { protein: 0, carbs: 0, fat: 0 };

  return {
    ...widget,
    badge: {
      label: 'Split',
      color: 'var(--text-muted)',
      background: 'color-mix(in srgb, var(--surface-strong) 72%, var(--surface))',
      borderColor: 'color-mix(in srgb, var(--text-muted-ui) 14%, var(--divider))',
    },
    chartSegments,
    detailLine: `${percentages.protein}% P • ${percentages.carbs}% C • ${percentages.fat}% F`,
    summaryLine: `${formatCompactNumber(totalCalories)} kcal`,
  };
}

export function buildDashboardHighlightWidgets({
  totals = {},
  target = {},
  activeWidgetIds = DEFAULT_ACTIVE_HIGHLIGHT_WIDGET_IDS,
} = {}) {
  return sanitizeActiveHighlightWidgetIds(activeWidgetIds)
    .map((widgetId) => getHighlightWidgetById(widgetId))
    .filter(Boolean)
    .map((widget) => {
      if (widget.type === 'composition') {
        return createMacroSplitHighlightWidget(widget, totals);
      }

      return createProgressHighlightWidget(widget, totals, target);
    });
}

export function formatCompactNumber(value) {
  const safeValue = normalizeNumber(value);

  if (Number.isInteger(safeValue)) {
    return String(safeValue);
  }

  return safeValue.toFixed(1).replace(/\.0$/, '');
}
