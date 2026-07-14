import { buildEmptyDayTotals } from '../../../domain/dailyLogs';
import {
  buildEngineDashboardHeroSummary,
  buildEngineDashboardBurnEstimate,
  buildEngineDashboardMacroSummary,
  buildEngineDashboardProfileSummary,
  buildEngineDashboardSummary,
  computeEnginePhysiology,
} from '../../../core/engine/indexPublic';
import { formatValueWithUnit } from '../../../lib/utils/format';
import { formatGoalLabel } from '../../../lib/utils/text';

const macroColors = {
  protein: 'var(--macro-protein)',
  carbs: 'var(--macro-carbs)',
  fat: 'var(--macro-fat)',
  kcal: 'var(--macro-kcal)',
};

export const DASHBOARD_MEAL_CATEGORIES = Object.freeze([
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'dinner', label: 'Dinner' },
  { key: 'snack', label: 'Snack' },
]);

const DASHBOARD_MEAL_CATEGORY_KEY_SET = new Set(
  DASHBOARD_MEAL_CATEGORIES.map((category) => category.key)
);

function toFiniteNumber(value, fallback = 0) {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : fallback;
}

function roundTotal(value) {
  return Math.round(toFiniteNumber(value) * 100) / 100;
}

export function normalizeDashboardMealCategoryKey(value = '') {
  const normalizedValue = String(value || '').trim().toLowerCase();

  if (normalizedValue === 'snacks') {
    return 'snack';
  }

  if (DASHBOARD_MEAL_CATEGORY_KEY_SET.has(normalizedValue)) {
    return normalizedValue;
  }

  return 'snack';
}

export function buildDashboardMealCategoryGroups(entries = []) {
  const groupMap = DASHBOARD_MEAL_CATEGORIES.reduce((accumulator, category) => {
    accumulator[category.key] = {
      ...category,
      entries: [],
      totals: buildEmptyDayTotals(),
      itemCount: 0,
    };
    return accumulator;
  }, {});

  const safeEntries = Array.isArray(entries) ? entries : [];

  safeEntries.forEach((entry) => {
    const categoryKey = normalizeDashboardMealCategoryKey(entry?.category);
    const group = groupMap[categoryKey] || groupMap.snack;

    group.entries.push(entry);
    group.itemCount += 1;
    group.totals = {
      proteinG: roundTotal(group.totals.proteinG + toFiniteNumber(entry?.proteinG)),
      carbsG: roundTotal(group.totals.carbsG + toFiniteNumber(entry?.carbsG)),
      fatG: roundTotal(group.totals.fatG + toFiniteNumber(entry?.fatG)),
      kcal: roundTotal(group.totals.kcal + toFiniteNumber(entry?.kcal)),
    };
  });

  return DASHBOARD_MEAL_CATEGORIES.map((category) => groupMap[category.key]);
}

export function getDashboardProfileInfo(profileRecord) {
  return profileRecord?.profile || {};
}

export function getDashboardTotals(todayTotals) {
  return todayTotals || buildEmptyDayTotals();
}

export function getDashboardTarget(activeTarget) {
  return activeTarget || buildEmptyDayTotals();
}

export function getCurrentWeightValue(profileInfo = {}) {
  return profileInfo.currentWeightKg || profileInfo.weightKg || 0;
}

export function getRemainingCalories(totals = {}, target = {}) {
  return buildEngineDashboardSummary({ totals, target }).remainingCalories;
}

export function getIntakeRatio(totals = {}, target = {}) {
  return buildEngineDashboardSummary({ totals, target }).intakeRatio;
}

export function buildDashboardProfileFacts(profileInfo = {}, physiology = null) {
  const summary = buildEngineDashboardProfileSummary({
    profileInfo,
    physiology,
  });

  return [
    {
      label: 'Goal',
      value: formatGoalLabel(summary.goal),
    },
    {
      label: 'Weight',
      value: formatValueWithUnit(summary.weightKg, 'kg'),
    },
    {
      label: 'BMR',
      value: formatValueWithUnit(summary.bmr, 'kcal'),
    },
    {
      label: 'TDEE',
      value: formatValueWithUnit(summary.tdee, 'kcal'),
    },
  ];
}

export function buildDashboardHeroMetrics(
  totals = {},
  target = {},
  intakeRatio = 0
) {
  const summary = buildEngineDashboardHeroSummary({ totals, target });

  return [
    {
      label: 'Logged',
      value: formatValueWithUnit(summary.loggedCalories, 'kcal'),
      accent: macroColors.kcal,
    },
    {
      label: 'Target',
      value: formatValueWithUnit(summary.targetCalories, 'kcal'),
      accent: 'var(--text)',
    },
    {
      label: 'Progress',
      value: `${intakeRatio}%`,
      accent: 'var(--text)',
    },
  ];
}

export function buildDashboardMacroCards(totals = {}, target = {}) {
  const summary = buildEngineDashboardMacroSummary({ totals, target });

  return [
    {
      key: 'kcal',
      label: 'Calories',
      current: summary.kcal.current,
      target: summary.kcal.target,
      color: macroColors.kcal,
      unit: 'kcal',
    },
    {
      key: 'protein',
      label: 'Protein',
      current: summary.protein.current,
      target: summary.protein.target,
      color: macroColors.protein,
      unit: 'g',
    },
    {
      key: 'carbs',
      label: 'Carbs',
      current: summary.carbs.current,
      target: summary.carbs.target,
      color: macroColors.carbs,
      unit: 'g',
    },
    {
      key: 'fat',
      label: 'Fats',
      current: summary.fat.current,
      target: summary.fat.target,
      color: macroColors.fat,
      unit: 'g',
    },
  ];
}

export function calculateDashboardScreenModel({
  profileRecord,
  todayTotals,
  activeTarget,
  todayEntriesCount = 0,
}) {
  const profileInfo = getDashboardProfileInfo(profileRecord);
  const totals = getDashboardTotals(todayTotals);
  const target = getDashboardTarget(activeTarget);
  const physiology = computeEnginePhysiology(profileInfo);
  const summary = buildEngineDashboardSummary({
    totals,
    target,
    physiology,
  });
  const { remainingCalories, intakeRatio } = summary;
  const burnEstimate = buildEngineDashboardBurnEstimate({
    physiology,
    target,
  });

  return {
    profileInfo,
    totals,
    target,
    todayCount: Number(todayEntriesCount || 0),
    remainingCalories,
    intakeRatio,
    burnedCalories: burnEstimate.estimatedBurnedCalories,
    dailyActiveBurnEstimate: burnEstimate.dailyActiveBurnEstimate,
    profileFacts: buildDashboardProfileFacts(profileInfo, physiology),
    heroMetrics: buildDashboardHeroMetrics(totals, target, intakeRatio),
    macroCards: buildDashboardMacroCards(totals, target),
  };
}

export function createDashboardScreenModelCalculator() {
  let lastProfileRecord = null;
  let lastTodayTotals = null;
  let lastActiveTarget = null;
  let lastTodayEntriesCount = null;
  let lastResult = null;

  return ({
    profileRecord,
    todayTotals,
    activeTarget,
    todayEntriesCount = 0,
  }) => {
    if (
      profileRecord === lastProfileRecord &&
      todayTotals === lastTodayTotals &&
      activeTarget === lastActiveTarget &&
      todayEntriesCount === lastTodayEntriesCount &&
      lastResult
    ) {
      return lastResult;
    }

    lastProfileRecord = profileRecord;
    lastTodayTotals = todayTotals;
    lastActiveTarget = activeTarget;
    lastTodayEntriesCount = todayEntriesCount;
    lastResult = calculateDashboardScreenModel({
      profileRecord,
      todayTotals,
      activeTarget,
      todayEntriesCount,
    });

    return lastResult;
  };
}

export const getDashboardScreenModel = createDashboardScreenModelCalculator();

// FILE: /mnt/data/fitrepo/src/features/dashboard/lib/dashboardViewModel.js
