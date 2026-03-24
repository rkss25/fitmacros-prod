import { buildEmptyDayTotals } from '../../../domain/dailyLogs';
import { calculateBmr, calculateTdee } from '../../../domain/profile';
import { formatValueWithUnit } from '../../../lib/utils/format';
import { formatGoalLabel } from '../../../lib/utils/text';

const macroColors = {
  protein: 'var(--macro-protein)',
  carbs: 'var(--macro-carbs)',
  fat: 'var(--macro-fat)',
  kcal: 'var(--macro-kcal)',
};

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
  return Math.max(Number(target.kcal || 0) - Number(totals.kcal || 0), 0);
}

export function getIntakeRatio(totals = {}, target = {}) {
  const targetKcal = Number(target.kcal || 0);

  if (targetKcal <= 0) {
    return 0;
  }

  return Math.round((Number(totals.kcal || 0) / targetKcal) * 100);
}

export function buildDashboardProfileFacts(profileInfo = {}) {
  const currentWeightValue = getCurrentWeightValue(profileInfo);
  const bmr = calculateBmr(profileInfo);
  const tdee = calculateTdee(profileInfo);

  return [
    {
      label: 'Goal',
      value: formatGoalLabel(profileInfo.goal),
    },
    {
      label: 'Weight',
      value: formatValueWithUnit(currentWeightValue || 0, 'kg'),
    },
    {
      label: 'BMR',
      value: formatValueWithUnit(bmr, 'kcal'),
    },
    {
      label: 'TDEE',
      value: formatValueWithUnit(tdee, 'kcal'),
    },
  ];
}

export function buildDashboardHeroMetrics(
  totals = {},
  target = {},
  intakeRatio = 0
) {
  return [
    {
      label: 'Logged',
      value: formatValueWithUnit(Number(totals.kcal || 0), 'kcal'),
      accent: macroColors.kcal,
    },
    {
      label: 'Target',
      value: formatValueWithUnit(Number(target.kcal || 0), 'kcal'),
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
  return [
    {
      key: 'kcal',
      label: 'Calories',
      current: Number(totals.kcal || 0),
      target: Number(target.kcal || 0),
      color: macroColors.kcal,
      unit: 'kcal',
    },
    {
      key: 'protein',
      label: 'Protein',
      current: Number(totals.proteinG || 0),
      target: Number(target.proteinG || 0),
      color: macroColors.protein,
      unit: 'g',
    },
    {
      key: 'carbs',
      label: 'Carbs',
      current: Number(totals.carbsG || 0),
      target: Number(target.carbsG || 0),
      color: macroColors.carbs,
      unit: 'g',
    },
    {
      key: 'fat',
      label: 'Fat',
      current: Number(totals.fatG || 0),
      target: Number(target.fatG || 0),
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
  const remainingCalories = getRemainingCalories(totals, target);
  const intakeRatio = getIntakeRatio(totals, target);

  return {
    profileInfo,
    totals,
    target,
    todayCount: Number(todayEntriesCount || 0),
    remainingCalories,
    intakeRatio,
    profileFacts: buildDashboardProfileFacts(profileInfo),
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