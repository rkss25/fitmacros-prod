import { INPUT_LIMITS } from '../../domain/inputLimits';

export const MACRO_SPLIT_COLORS = {
  protein: 'var(--macro-protein)',
  carbs: 'var(--macro-carbs)',
  fat: 'var(--macro-fat)',
};

export const MACRO_SPLIT_CONFIG = [
  {
    key: 'proteinG',
    shortKey: 'protein',
    shortLabel: 'P',
    label: 'Protein',
    color: MACRO_SPLIT_COLORS.protein,
    caloriesPerGram: 4,
  },
  {
    key: 'carbsG',
    shortKey: 'carbs',
    shortLabel: 'C',
    label: 'Carbs',
    color: MACRO_SPLIT_COLORS.carbs,
    caloriesPerGram: 4,
  },
  {
    key: 'fatG',
    shortKey: 'fat',
    shortLabel: 'F',
    label: 'Fats',
    color: MACRO_SPLIT_COLORS.fat,
    caloriesPerGram: 9,
  },
];

export function normalizeMacroNumericInput(value, limitKey = '') {
  const numericValue = Number(value ?? 0);
  if (!Number.isFinite(numericValue) || numericValue < 0) {
    return 0;
  }

  const max = INPUT_LIMITS[limitKey]?.max;
  return Number.isFinite(max) ? Math.min(numericValue, max) : numericValue;
}

export function formatMacroSplitValue(value) {
  if (!Number.isFinite(value)) {
    return '0';
  }
  return Number.isInteger(value) ? String(value) : value.toFixed(1).replace(/\.0$/, '');
}

export function getMacroSplitMetrics(form = {}) {
  const metrics = MACRO_SPLIT_CONFIG.map((macro) => {
    const limitKey = macro.key === 'proteinG' ? 'mealProteinG' : macro.key === 'carbsG' ? 'mealCarbsG' : 'mealFatG';
    const grams = normalizeMacroNumericInput(form[macro.key], limitKey);
    const calories = grams * macro.caloriesPerGram;
    return {
      ...macro,
      grams,
      calories,
    };
  });

  const totalMacroCalories = metrics.reduce((sum, item) => sum + item.calories, 0);

  return metrics.map((item) => ({
    ...item,
    percentage: totalMacroCalories > 0 ? Math.round((item.calories / totalMacroCalories) * 100) : 0,
    widthPercent: totalMacroCalories > 0 ? (item.calories / totalMacroCalories) * 100 : 0,
  }));
}

export function buildMacroSummaryLineParts({ kcal, proteinG, carbsG, fatG }) {
  const metrics = getMacroSplitMetrics({ proteinG, carbsG, fatG });

  return {
    kcalText: `${formatMacroSplitValue(normalizeMacroNumericInput(kcal, 'mealCalories'))}kcal`,
    metrics: metrics.map((metric) => ({
      key: metric.key,
      color: metric.color,
      label: metric.shortLabel,
      gramsText: `${formatMacroSplitValue(metric.grams)}g`,
      percentageText: `${metric.percentage}%`,
      text: `${formatMacroSplitValue(metric.grams)}g ${metric.shortLabel} (${metric.percentage}%)`,
    })),
  };
}

export function truncateFoodDetailName(value, maxLength = 100) {
  const normalized = `${value ?? ''}`.trim();
  if (!normalized) {
    return 'Untitled Entry';
  }
  if (normalized.length <= maxLength) {
    return normalized;
  }
  return `${normalized.slice(0, Math.max(0, maxLength - 3)).trimEnd()}...`;
}
