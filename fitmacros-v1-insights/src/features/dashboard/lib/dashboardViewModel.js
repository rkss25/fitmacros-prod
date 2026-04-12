import { buildEmptyDayTotals } from '../../../domain/dailyLogs';
import {
  buildEngineDashboardHeroSummary,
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
      label: 'Fat',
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

  return {
    profileInfo,
    totals,
    target,
    todayCount: Number(todayEntriesCount || 0),
    remainingCalories,
    intakeRatio,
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