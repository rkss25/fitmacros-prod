import { calculateCaloriesFromMacros } from '../../../domain/macros';
import { normalizeDaySummary, normalizeDayTotals } from '../../../domain/dailyLogs';
import {
  buildEngineRangeContext,
  buildEngineRangeDaySummary,
  buildEngineRangeDays,
  getAverageEngineDayTargetValue,
  getLoggedEngineDays,
  resolveEngineDayTarget,
  resolveEngineDayTdee,
} from '../dailyContext/dailyContext';
import { enumerateDayKeys, getTodayKey } from '../../../lib/utils/date';
import { shiftIsoDate } from '../../../lib/utils/dateRange';
import { roundRecommendedCalories } from '../../../lib/utils/calories';
import { formatValueWithUnit } from '../../../lib/utils/format';
import { getMacroSplitMetrics } from '../../../lib/ui/macroSplit';
import {
  calculateCalorieAdherence,
  getCalorieAdherenceDirection,
} from '../targets/targets';

const CALORIE_ADHERENCE_THRESHOLD_PERCENT = 90;
const INSUFFICIENT_LOGGED_DAYS = 3;
const HIGH_VARIANCE_STDDEV_KCAL = 350;
const LOW_PROTEIN_ADHERENCE_PERCENT = 60;
const STRONG_LOGGING_RATE_PERCENT = 85;
const STRONG_ADHERENCE_PERCENT = 80;
const STRONG_PROTEIN_PERCENT = 80;
const ADHERENCE_THRESHOLD_PERCENT = 90;
const NO_DATA_STATUS = 'No data';
const KCAL_PER_KG_BODY_WEIGHT_ESTIMATE = 7700;
const MAINTENANCE_BALANCE_BAND_KCAL = 150;

function roundPercent(value) {
  return Math.round(Number(value || 0) * 100) / 100;
}

function buildBehaviorExecutionReliability({ loggingCoverageScore = null, loggedDays = 0, totalDays = 0 } = {}) {
  const coverage = loggingCoverageScore === null || loggingCoverageScore === undefined
    ? null
    : roundPercent(loggingCoverageScore);
  const reasons = [];

  if (!totalDays) reasons.push('no_execution_range');
  if (!loggedDays) reasons.push('no_logged_days');
  else if (loggedDays < 3) reasons.push('insufficient_logged_days');
  else if (loggedDays < 7) reasons.push('limited_logged_days');
  else reasons.push('sufficient_logged_day_volume');

  if (coverage === null) reasons.push('missing_logging_coverage');
  else if (coverage < 35) reasons.push('low_logging_coverage');
  else if (coverage < 60) reasons.push('limited_logging_coverage');
  else reasons.push('sufficient_logging_coverage');

  let confidence = 'none';
  if (coverage !== null && loggedDays > 0) {
    if (coverage >= 80 && loggedDays >= 14) confidence = 'high';
    else if (coverage >= 60 && loggedDays >= 7) confidence = 'moderate';
    else if (coverage >= 35 && loggedDays >= 3) confidence = 'low';
    else confidence = 'very_low';
  }

  return {
    score: coverage,
    confidence,
    canJudgeExecution: Boolean(coverage !== null && coverage >= 35 && loggedDays >= 3),
    reasons: Array.from(new Set(reasons)),
  };
}

export function computeEngineStrictAdherencePercent(actual, target) {
  const safeActual = Number(actual || 0);
  const safeTarget = Number(target || 0);

  if (!safeTarget) {
    return 0;
  }

  const deviation = Math.abs(safeActual - safeTarget) / safeTarget;
  return Math.max(0, Math.min(100, Math.round(100 - deviation * 100)));
}

export function computeEngineBehavior({
  dailyLogs = [],
  dateRange = null,
  todayKey = '',
  activeTarget = null,
} = {}) {
  const rangeContext = buildEngineRangeContext({
    dailyLogs,
    dateRange,
    todayKey,
  });
  const dailySeries = rangeContext.days.map((day) => {
    const dayTarget = resolveEngineDayTarget(day, activeTarget);
    const targetKcal = Number(dayTarget?.kcal || 0);
    const actualKcal = Number(day?.totals?.kcal || 0);
    const isLogged = Boolean(day?.isLogged);
    const calorieConsistency =
      isLogged && targetKcal > 0
        ? calculateCalorieAdherence(actualKcal, targetKcal)
        : null;
    const calorieAdherence =
      targetKcal > 0 ? calculateCalorieAdherence(actualKcal, targetKcal) : null;

    return {
      dayId: day.dayId,
      isLogged,
      entryCount: Number(day?.entryCount || 0),
      totals: day?.totals || {
        kcal: 0,
        proteinG: 0,
        carbsG: 0,
        fatG: 0,
      },
      targetKcal: targetKcal || null,
      loggingCoverageContribution: isLogged ? 100 : 0,
      calorieConsistency,
      calorieAdherence,
      calorieAdherenceDirection:
        targetKcal > 0 ? getCalorieAdherenceDirection(actualKcal, targetKcal) : null,
    };
  });

  const totalDays = dailySeries.length;
  const loggedDays = dailySeries.filter((day) => day.isLogged).length;
  const consistencyInputs = dailySeries
    .map((day) => day.calorieConsistency)
    .filter((value) => value !== null);
  const adherenceInputs = dailySeries
    .map((day) => day.calorieAdherence)
    .filter((value) => value !== null);
  const loggingCoverageScore = totalDays
    ? roundPercent((loggedDays / totalDays) * 100)
    : null;
  const calorieConsistencyScore = consistencyInputs.length
    ? roundPercent(
        consistencyInputs.reduce((sum, value) => sum + value, 0) /
          consistencyInputs.length
      )
    : null;
  const calorieAdherenceScore = adherenceInputs.length
    ? roundPercent(
        adherenceInputs.reduce((sum, value) => sum + value, 0) /
          adherenceInputs.length
      )
    : null;
  const lastDayWithTarget = [...dailySeries].reverse().find((day) => day.targetKcal);
  const averageTargetKcal = getAverageEngineDayTargetValue(rangeContext.days, activeTarget, 'kcal');

  return {
    rangeContext: {
      startDate: rangeContext.startDate,
      endDate: rangeContext.endDate,
      requestedStartDate: rangeContext.requestedStartDate,
      requestedEndDate: rangeContext.requestedEndDate,
      totalDays: rangeContext.totalDays,
      loggedDays: rangeContext.loggedDays,
      skippedDays: rangeContext.skippedDays,
      coverage: rangeContext.coverage,
      confidence: rangeContext.confidence,
      rangeLabel: rangeContext.rangeLabel,
      isTrimmedToFirstLoggedDay: rangeContext.isTrimmedToFirstLoggedDay,
      firstLoggedDayId: rangeContext.firstLoggedDayId,
      targetSnapshotCoveragePercent: rangeContext.targetSnapshotCoveragePercent,
      physiologySnapshotCoveragePercent: rangeContext.physiologySnapshotCoveragePercent,
    },
    loggingCoverage: {
      score: loggingCoverageScore,
      loggedDays,
      totalDays,
      label: loggingCoverageScore === null ? null : 'logging_coverage',
    },
    calorieConsistency: {
      score: calorieConsistencyScore,
      evaluatedDays: consistencyInputs.length,
      skippedDays: totalDays - consistencyInputs.length,
      targetKcal: averageTargetKcal || null,
      label: calorieConsistencyScore === null ? null : 'calorie_consistency',
    },
    calorieAdherence: {
      score: calorieAdherenceScore,
      direction:
        lastDayWithTarget
          ? lastDayWithTarget.calorieAdherenceDirection
          : null,
      label: calorieAdherenceScore === null ? null : 'calorie_adherence',
    },
    loggedDayCalorieAdherence: {
      score: calorieConsistencyScore,
      evaluatedDays: consistencyInputs.length,
      skippedDays: totalDays - consistencyInputs.length,
      targetKcal: averageTargetKcal || null,
      label: calorieConsistencyScore === null ? null : 'logged_day_calorie_adherence',
    },
    strictRangeCalorieAdherence: {
      score: calorieAdherenceScore,
      evaluatedDays: adherenceInputs.length,
      unloggedDays: totalDays - loggedDays,
      direction:
        lastDayWithTarget
          ? lastDayWithTarget.calorieAdherenceDirection
          : null,
      label: calorieAdherenceScore === null ? null : 'strict_range_calorie_adherence',
      missingLogsReduceScore: true,
    },
    executionReliability: buildBehaviorExecutionReliability({
      loggingCoverageScore,
      loggedDays,
      totalDays,
    }),
    dailySeries,
  };
}



export function buildEngineHistoryBaseTotals({
  entries = [],
} = {}) {
  return (Array.isArray(entries) ? entries : []).reduce(
    (accumulator, entry) => ({
      kcal: accumulator.kcal + Number(entry?.kcal || 0),
      proteinG: accumulator.proteinG + Number(entry?.proteinG || 0),
      carbsG: accumulator.carbsG + Number(entry?.carbsG || 0),
      fatG: accumulator.fatG + Number(entry?.fatG || 0),
    }),
    { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 }
  );
}

export function getEngineHistoryRecommendedCalories(form = {}) {
  return roundRecommendedCalories(calculateCaloriesFromMacros({
    proteinG: Number(form?.proteinG || 0),
    carbsG: Number(form?.carbsG || 0),
    fatG: Number(form?.fatG || 0),
  }));
}

export function buildEngineHistoryAdjustmentDraft({
  targetTotals = null,
  baseTotals = null,
} = {}) {
  const source = targetTotals || baseTotals || {};

  return {
    kcal: String(source?.kcal || ''),
    proteinG: String(source?.proteinG || ''),
    carbsG: String(source?.carbsG || ''),
    fatG: String(source?.fatG || ''),
  };
}

export function buildEngineHistoryInsights({
  historyDays = [],
  activeTarget = null,
  range = null,
} = {}) {
  const historyDayMap = buildHistoryDayMap(historyDays);
  const hasRange = Boolean(range?.startDate && range?.endDate);
  const rangeDayIds = getEligibleRangeDayIds(range, historyDays);
  const rangeDays = hasRange
    ? buildEngineRangeDays(rangeDayIds, historyDayMap)
    : (Array.isArray(historyDays) ? historyDays : []).map((day) =>
        buildEngineRangeDaySummary(day?.dayId || day?.date, day)
      );
  const loggedDays = getLoggedEngineDays(rangeDays);
  const totals = getTotalsForDays(loggedDays);

  const loggedDayCount = loggedDays.length;
  const totalDayCount = rangeDays.length;
  const averageCalories = loggedDayCount > 0 ? Math.round(totals.kcal / loggedDayCount) : 0;
  const averageProtein = loggedDayCount > 0 ? Math.round(totals.proteinG / loggedDayCount) : 0;
  const averageCarbs = loggedDayCount > 0 ? Math.round(totals.carbsG / loggedDayCount) : 0;
  const averageFat = loggedDayCount > 0 ? Math.round(totals.fatG / loggedDayCount) : 0;
  const consistencyAdherence = buildEngineConsistencyAdherenceMetrics({
    rangeDays,
    activeTarget,
  });
  const consistency = consistencyAdherence.avgConsistency;
  const adherence = consistencyAdherence.avgAdherence;

  return {
    totalCalories: totals.kcal,
    totalProtein: totals.proteinG,
    totalCarbs: totals.carbsG,
    totalFat: totals.fatG,
    averageCalories,
    averageProtein,
    averageCarbs,
    averageFat,
    loggedDayCount,
    totalDayCount,
    consistency,
    adherence,
  };
}


export function buildEngineInsightsRules({
  historyDays = [],
  activeTarget = null,
  range = null,
} = {}) {
  const rangeDayIds = getEligibleRangeDayIds(range, historyDays);

  if (!rangeDayIds.length) {
    return [];
  }

  const historyDayMap = buildHistoryDayMap(historyDays);
  const rangeDays = rangeDayIds.map((dayId) =>
    buildEngineRangeDaySummary(dayId, historyDayMap.get(dayId))
  );
  const loggedDays = rangeDays.filter((day) => day.isLogged);

  if (loggedDays.length < INSUFFICIENT_LOGGED_DAYS) {
    return [
      buildInsufficientDataRule({
        loggedDays: loggedDays.length,
        totalDays: rangeDayIds.length,
      }),
    ];
  }

  const rules = [];
  const calorieVarianceRule = buildHighCalorieVarianceRule(loggedDays);
  const proteinAdherenceRule = buildLowProteinAdherenceRule(loggedDays, activeTarget);
  const strongConsistencyRule = buildStrongConsistencyRule(
    rangeDays,
    loggedDays,
    activeTarget
  );

  if (calorieVarianceRule) rules.push(calorieVarianceRule);
  if (proteinAdherenceRule) rules.push(proteinAdherenceRule);
  if (strongConsistencyRule) rules.push(strongConsistencyRule);

  return rules.sort((left, right) => right.priority - left.priority);
}

export function buildEngineInsightsTrendCards({
  historyDays = [],
  activeTarget = null,
  range = null,
  physiology = null,
} = {}) {
  const rangeDayIds = getEligibleRangeDayIds(range, historyDays);

  if (!rangeDayIds.length) {
    return buildEmptyTrendCards();
  }

  const historyDayMap = buildHistoryDayMap(historyDays);
  const currentRangeDays = buildEngineRangeDays(rangeDayIds, historyDayMap);
  const loggedDays = getLoggedEngineDays(currentRangeDays);
  const averageCalories = getAverageCalories(currentRangeDays);
  const averageProtein = getAverageMacroGrams(currentRangeDays, 'proteinG');
  const averageCarbs = getAverageMacroGrams(currentRangeDays, 'carbsG');
  const averageFat = getAverageMacroGrams(currentRangeDays, 'fatG');
  const averageTargetKcal = getAverageEngineDayTargetValue(currentRangeDays, activeTarget, 'kcal');
  const averageProteinTarget = getAverageEngineDayTargetValue(currentRangeDays, activeTarget, 'proteinG');
  const averageCarbsTarget = getAverageEngineDayTargetValue(currentRangeDays, activeTarget, 'carbsG');
  const averageFatTarget = getAverageEngineDayTargetValue(currentRangeDays, activeTarget, 'fatG');
  const macroSplit = buildMacroSplitTrendModel(currentRangeDays);
  const macroAdherence = buildMacroAdherenceTrendModel(currentRangeDays, activeTarget);
  const consistencyAdherence = buildEngineConsistencyAdherenceMetrics({
    rangeDays: currentRangeDays,
    activeTarget,
  });
  const tdee = Number(physiology?.tdee || activeTarget?.tdee || 0);
  const weightAnalysis = buildWeightAnalysisTrendModel(currentRangeDays, tdee);
  const totalDays = currentRangeDays.length;
  const endingStreak = getEndingLoggingStreak(currentRangeDays);

  return [
    {
      id: 'calorie-trend-chart',
      title: 'Calorie Trend',
      meta: `${loggedDays.length} logged`,
      value: `${formatValueWithUnit(averageCalories, 'kcal')} avg`,
      subtitle: averageTargetKcal
        ? `Target ${formatValueWithUnit(averageTargetKcal, 'kcal')} average across this range.`
        : 'Set a calorie target to compare the line against your goal.',
      chartType: 'calorie-trend',
      unit: 'kcal',
      targetValue: averageTargetKcal,
      data: buildLineTrendSeries(currentRangeDays, 'kcal', activeTarget, 'kcal'),
      footerItems: [
        { key: 'daily-average', label: 'Daily Avg.', value: averageCalories || '—', unit: averageCalories ? 'kcal' : '' },
        { key: 'target', label: 'Target', value: averageTargetKcal ? Math.round(averageTargetKcal) : '—', unit: averageTargetKcal ? 'kcal' : '' },
        { key: 'streak', label: 'Streak', value: endingStreak, unit: 'day', iconKey: 'streak' },
      ],
    },
    {
      id: 'macro-intake-trend-chart',
      title: 'Macro Trend',
      meta: `${loggedDays.length} logged`,
      value: loggedDays.length ? `${averageProtein}g P • ${averageCarbs}g C • ${averageFat}g F avg` : 'No data',
      subtitle: loggedDays.length
        ? 'Average macro grams compared with active targets.'
        : 'No macro data in this range yet.',
      chartType: 'macro-intake-trend',
      unit: 'g',
      targetValues: {
        protein: averageProteinTarget,
        carbs: averageCarbsTarget,
        fat: averageFatTarget,
      },
      data: buildMacroIntakeTrendSeries(currentRangeDays, activeTarget),
      footerItems: [
        buildMacroAverageFooterItem('protein', 'Protein', averageProtein, averageProteinTarget),
        buildMacroAverageFooterItem('carbs', 'Carbs', averageCarbs, averageCarbsTarget),
        buildMacroAverageFooterItem('fat', 'Fat', averageFat, averageFatTarget),
      ],
    },
    {
      id: 'macro-split-trend-chart',
      title: 'Macro Split Trend',
      meta: `${loggedDays.length} logged`,
      value: macroSplit.summary,
      subtitle: loggedDays.length
        ? 'Average macro calorie contribution across logged days.'
        : 'No macro data in this range yet.',
      chartType: 'macro-split-trend',
      data: macroSplit.data,
      footerItems: macroSplit.footerItems,
    },
    {
      id: 'macro-adherence-chart',
      title: 'Macro Adherence',
      meta: `${loggedDays.length} logged`,
      value: `${macroAdherence.overall}% overall`,
      subtitle: loggedDays.length
        ? 'Macro target closeness across logged days.'
        : 'No macro data in this range yet.',
      chartType: 'macro-adherence-trend',
      data: macroAdherence.days,
      footerItems: macroAdherence.footerItems,
    },
    {
      id: 'consistency-adherence-chart',
      title: 'Consistency & Adherence',
      meta: `${loggedDays.length} logged`,
      value: `${consistencyAdherence.avgConsistency}% consistency`,
      subtitle: loggedDays.length
        ? 'Calorie consistency and calorie/protein adherence across logged days.'
        : 'No logged days in this range yet.',
      chartType: 'consistency-adherence-trend',
      data: consistencyAdherence.days.map((day) => ({
        ...day,
        label: buildSparseLabelMap(currentRangeDays.map((rangeDay) => rangeDay.dayId)).get(day.dayId) || '',
        tooltipLabel: formatTooltipDate(day.dayId),
      })),
      footerItems: [
        { key: 'logged', label: 'Logged', value: `${consistencyAdherence.loggedDayCount}/${consistencyAdherence.totalDayCount}` },
        { key: 'consistency', label: 'Consistency', value: consistencyAdherence.avgConsistency, unit: '%', colorKey: 'consistency' },
        { key: 'adherence', label: 'Adherence', value: consistencyAdherence.avgAdherence, unit: '%', colorKey: 'adherence' },
      ],
    },
    {
      id: 'weight-analysis-chart',
      title: 'Weight Analysis',
      meta: `${loggedDays.length} logged`,
      value: weightAnalysis.summary,
      subtitle: tdee
        ? 'Calorie intake compared with estimated TDEE burn across logged days.'
        : 'Add profile details to estimate TDEE burn for weight analysis.',
      chartType: 'weight-analysis-trend',
      unit: 'kcal',
      targetValue: tdee,
      data: weightAnalysis.data,
      footerItems: weightAnalysis.footerItems,
    },
  ];
}


export function buildEngineInsightsHighlightCards({
  historyDays = [],
  activeTarget = null,
  range = null,
} = {}) {
  const rangeDayIds = getEligibleRangeDayIds(range, historyDays);

  if (!rangeDayIds.length) {
    return buildEmptyHighlightCards();
  }

  const historyDayMap = buildHistoryDayMap(historyDays);
  const currentRangeDays = buildEngineRangeDays(rangeDayIds, historyDayMap);
  const previousRange = buildPreviousRange(range);
  const previousRangeDays = buildEngineRangeDays(
    getEligibleRangeDayIds(previousRange, historyDays),
    historyDayMap
  );

  return [
    buildCalorieAdherenceCard(currentRangeDays, activeTarget),
    buildProteinConsistencyCard(currentRangeDays, activeTarget),
    buildLoggingConsistencyCard(rangeDayIds, currentRangeDays),
    buildCalorieTrendCard(currentRangeDays, previousRangeDays),
  ];
}

function getEligibleRangeDayIds(range, historyDays = []) {
  return buildEngineRangeContext({
    historyDays,
    range,
  }).dayIds;
}

function getRangeDayIds(range) {
  if (!range?.startDate || !range?.endDate) {
    return [];
  }
  return enumerateDayKeys(range.startDate, range.endDate);
}

function buildHistoryDayMap(historyDays = []) {
  return new Map(
    (Array.isArray(historyDays) ? historyDays : [])
      .filter((day) => day?.dayId)
      .map((day) => [String(day.dayId), day])
  );
}

function getTotalsForDays(days = []) {
  return (Array.isArray(days) ? days : []).reduce(
    (accumulator, day) => {
      const normalizedTotals = normalizeDayTotals(day?.totals || {});

      return {
        kcal: accumulator.kcal + Number(normalizedTotals.kcal || 0),
        proteinG: accumulator.proteinG + Number(normalizedTotals.proteinG || 0),
        carbsG: accumulator.carbsG + Number(normalizedTotals.carbsG || 0),
        fatG: accumulator.fatG + Number(normalizedTotals.fatG || 0),
      };
    },
    { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 }
  );
}

export function buildEngineConsistencyAdherenceMetrics({
  rangeDays = [],
  activeTarget = null,
} = {}) {
  const normalizedDays = (Array.isArray(rangeDays) ? rangeDays : []).map((day) =>
    buildEngineRangeDaySummary(day?.dayId || day?.date, day)
  );
  const dayMetrics = normalizedDays.map((day) => {
    const hasData = day.isLogged;
    const dayTarget = resolveEngineDayTarget(day, activeTarget);
    const calorieAdherence = hasData
      ? computeEngineStrictAdherencePercent(day.totals?.kcal, dayTarget?.kcal)
      : 0;
    const proteinAdherence = hasData
      ? computeEngineStrictAdherencePercent(day.totals?.proteinG, dayTarget?.proteinG)
      : 0;

    return {
      dayId: day.dayId,
      hasData,
      consistency: hasData ? calorieAdherence : 0,
      adherence: hasData ? Math.round((calorieAdherence + proteinAdherence) / 2) : 0,
    };
  });
  const loggedMetrics = dayMetrics.filter((day) => day.hasData);
  const avgConsistency = loggedMetrics.length
    ? Math.round(loggedMetrics.reduce((sum, day) => sum + day.consistency, 0) / loggedMetrics.length)
    : 0;
  const avgAdherence = loggedMetrics.length
    ? Math.round(loggedMetrics.reduce((sum, day) => sum + day.adherence, 0) / loggedMetrics.length)
    : 0;

  return {
    days: dayMetrics,
    loggedDayCount: loggedMetrics.length,
    totalDayCount: normalizedDays.length,
    avgConsistency,
    avgAdherence,
  };
}

function buildInsufficientDataRule({ loggedDays = 0, totalDays = 0 }) {
  return {
    id: 'insufficient-data',
    tone: 'info',
    title: 'Not enough data yet',
    description:
      loggedDays > 0
        ? `Only ${loggedDays} of ${totalDays} days are logged in this range. Add a few more days to make the insights reliable.`
        : 'There are no logged days in this range yet. Add a few days to unlock reliable insights.',
    priority: 100,
  };
}

function buildHighCalorieVarianceRule(loggedDays = []) {
  const calorieValues = loggedDays
    .map((day) => Number(day.totals?.kcal || 0))
    .filter((value) => value > 0);

  if (calorieValues.length < INSUFFICIENT_LOGGED_DAYS) {
    return null;
  }

  const standardDeviation = getStandardDeviation(calorieValues);

  if (standardDeviation < HIGH_VARIANCE_STDDEV_KCAL) {
    return null;
  }

  return {
    id: 'high-calorie-variance',
    tone: 'neutral',
    title: 'Calorie intake is fluctuating a lot',
    description: `Your logged calories vary by about ${Math.round(standardDeviation)} kcal day to day. Tighter consistency will make the trend easier to trust.`,
    priority: 80,
  };
}

function buildLowProteinAdherenceRule(loggedDays = [], activeTarget = null) {
  const targetAwareDays = loggedDays
    .map((day) => ({
      day,
      proteinTarget: Number(resolveEngineDayTarget(day, activeTarget)?.proteinG || 0),
    }))
    .filter(({ proteinTarget }) => proteinTarget > 0);

  if (!targetAwareDays.length) {
    return null;
  }

  const hitDays = targetAwareDays.filter(
    ({ day, proteinTarget }) => Number(day.totals?.proteinG || 0) >= proteinTarget
  ).length;
  const adherencePercent = getPercent(hitDays, targetAwareDays.length);

  if (adherencePercent >= LOW_PROTEIN_ADHERENCE_PERCENT) {
    return null;
  }

  return {
    id: 'low-protein-adherence',
    tone: 'warning',
    title: 'Protein target is being missed often',
    description: `Protein goal was met on ${hitDays} of ${targetAwareDays.length} logged days in this range.`,
    priority: 90,
  };
}

function buildStrongConsistencyRule(rangeDays = [], loggedDays = [], activeTarget = null) {
  if (!rangeDays.length || !loggedDays.length) {
    return null;
  }

  const loggingRate = getPercent(loggedDays.length, rangeDays.length);
  const calorieAdherencePercent = getCalorieAdherencePercent(loggedDays, activeTarget);
  const proteinAdherencePercent = getProteinAdherencePercent(loggedDays, activeTarget);

  if (
    loggingRate < STRONG_LOGGING_RATE_PERCENT ||
    calorieAdherencePercent < STRONG_ADHERENCE_PERCENT ||
    proteinAdherencePercent < STRONG_PROTEIN_PERCENT
  ) {
    return null;
  }

  return {
    id: 'strong-consistency',
    tone: 'positive',
    title: 'Your logging looks strong and reliable',
    description: `You logged ${loggedDays.length} of ${rangeDays.length} days with solid calorie and protein consistency across this range.`,
    priority: 70,
  };
}

function getPercent(hitCount, totalCount) {
  const safeTotalCount = Math.max(Number(totalCount || 0), 0);

  if (!safeTotalCount) {
    return 0;
  }

  return Math.round((Math.max(Number(hitCount || 0), 0) / safeTotalCount) * 100);
}

function getCalorieAdherencePercent(loggedDays = [], activeTarget = null) {
  const targetAwareDays = loggedDays
    .map((day) => ({
      day,
      targetCalories: Number(resolveEngineDayTarget(day, activeTarget)?.kcal || 0),
    }))
    .filter(({ targetCalories }) => targetCalories > 0);

  if (!targetAwareDays.length) {
    return 0;
  }

  const hitDays = targetAwareDays.filter(
    ({ day, targetCalories }) =>
      computeEngineStrictAdherencePercent(Number(day.totals?.kcal || 0), targetCalories) >=
      CALORIE_ADHERENCE_THRESHOLD_PERCENT
  ).length;

  return getPercent(hitDays, targetAwareDays.length);
}

function getProteinAdherencePercent(loggedDays = [], activeTarget = null) {
  const targetAwareDays = loggedDays
    .map((day) => ({
      day,
      targetProtein: Number(resolveEngineDayTarget(day, activeTarget)?.proteinG || 0),
    }))
    .filter(({ targetProtein }) => targetProtein > 0);

  if (!targetAwareDays.length) {
    return 0;
  }

  const hitDays = targetAwareDays.filter(
    ({ day, targetProtein }) => Number(day.totals?.proteinG || 0) >= targetProtein
  ).length;

  return getPercent(hitDays, targetAwareDays.length);
}

function getStandardDeviation(values = []) {
  if (!values.length) {
    return 0;
  }

  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const variance =
    values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length;

  return Math.sqrt(variance);
}

function buildPreviousRange(range) {
  if (!range?.startDate || !range?.endDate) {
    return null;
  }

  const currentRangeDayIds = enumerateDayKeys(range.startDate, range.endDate);

  if (!currentRangeDayIds.length) {
    return null;
  }

  const previousEndDate = shiftIsoDate(range.startDate, -1);
  const previousStartDate = shiftIsoDate(
    previousEndDate,
    -(currentRangeDayIds.length - 1)
  );

  if (!previousStartDate || !previousEndDate) {
    return null;
  }

  return {
    startDate: previousStartDate,
    endDate: previousEndDate,
  };
}

function getHitRate(hitCount, totalCount) {
  const safeTotalCount = Math.max(Number(totalCount || 0), 0);

  if (!safeTotalCount) {
    return 0;
  }

  return Math.round((Math.max(Number(hitCount || 0), 0) / safeTotalCount) * 100);
}

function getStatusFromPercent(percent) {
  const safePercent = Math.round(Number(percent || 0));

  if (safePercent <= 0) return NO_DATA_STATUS;
  if (safePercent >= 85) return 'Good';
  if (safePercent >= 60) return 'Caution';
  return 'Poor';
}

function getAverageCalories(days = []) {
  const loggedDays = getLoggedEngineDays(days);

  if (!loggedDays.length) {
    return 0;
  }

  const totalCalories = loggedDays.reduce(
    (sum, day) => sum + Number(day.totals?.kcal || 0),
    0
  );

  return Math.round(totalCalories / loggedDays.length);
}

export function getEngineLoggingStreak(historyDays = [], todayKey = getTodayKey()) {
  const loggedDayIds = new Set(
    (Array.isArray(historyDays) ? historyDays : [])
      .filter((day) => Number(day?.entryCount || 0) > 0 && String(day?.dayId || '').trim())
      .map((day) => String(day.dayId).trim())
  );
  const resolvedTodayKey = String(todayKey || getTodayKey()).trim() || getTodayKey();

  if (!loggedDayIds.has(resolvedTodayKey)) {
    return 0;
  }

  let streak = 0;
  let cursor = resolvedTodayKey;

  while (cursor && loggedDayIds.has(cursor)) {
    streak += 1;
    cursor = shiftIsoDate(cursor, -1);
  }

  return streak;
}

function getEndingLoggingStreak(days = []) {
  let streak = 0;

  for (let index = days.length - 1; index >= 0; index -= 1) {
    if (!days[index]?.isLogged) {
      break;
    }
    streak += 1;
  }

  return streak;
}

function buildCalorieAdherenceCard(days = [], activeTarget = null) {
  const loggedDays = getLoggedEngineDays(days);
  const targetAwareDays = loggedDays
    .map((day) => ({
      day,
      targetCalories: Number(resolveEngineDayTarget(day, activeTarget)?.kcal || 0),
    }))
    .filter(({ targetCalories }) => targetCalories > 0);

  if (!targetAwareDays.length) {
    return {
      id: 'calorie-adherence',
      title: 'Calorie Adherence',
      value: '0%',
      subtitle: 'No logged days in this range yet.',
      status: NO_DATA_STATUS,
    };
  }

  const hitDays = targetAwareDays.filter(
    ({ day, targetCalories }) =>
      computeEngineStrictAdherencePercent(Number(day.totals?.kcal || 0), targetCalories) >=
      ADHERENCE_THRESHOLD_PERCENT
  ).length;
  const hitRate = getHitRate(hitDays, targetAwareDays.length);

  return {
    id: 'calorie-adherence',
    title: 'Calorie Adherence',
    value: `${hitRate}%`,
    subtitle: `Hit target on ${hitDays} of ${targetAwareDays.length} logged days.`,
    status: getStatusFromPercent(hitRate),
  };
}

function buildProteinConsistencyCard(days = [], activeTarget = null) {
  const loggedDays = getLoggedEngineDays(days);
  const targetAwareDays = loggedDays
    .map((day) => ({
      day,
      targetProtein: Number(resolveEngineDayTarget(day, activeTarget)?.proteinG || 0),
    }))
    .filter(({ targetProtein }) => targetProtein > 0);

  if (!targetAwareDays.length) {
    return {
      id: 'protein-consistency',
      title: 'Protein Consistency',
      value: '0%',
      subtitle: 'No protein target or logged days in this range yet.',
      status: NO_DATA_STATUS,
    };
  }

  const hitDays = targetAwareDays.filter(
    ({ day, targetProtein }) => Number(day.totals?.proteinG || 0) >= targetProtein
  ).length;
  const hitRate = getHitRate(hitDays, targetAwareDays.length);

  return {
    id: 'protein-consistency',
    title: 'Protein Consistency',
    value: `${hitRate}%`,
    subtitle: `Protein goal met on ${hitDays} of ${targetAwareDays.length} logged days.`,
    status: getStatusFromPercent(hitRate),
  };
}

function buildLoggingConsistencyCard(rangeDayIds = [], days = []) {
  const totalDays = rangeDayIds.length;

  if (!totalDays) {
    return {
      id: 'logging-consistency',
      title: 'Logging Consistency',
      value: '0/0',
      subtitle: 'No range selected yet.',
      status: NO_DATA_STATUS,
    };
  }

  const loggedDays = getLoggedEngineDays(days).length;
  const loggingRate = getHitRate(loggedDays, totalDays);
  const endingStreak = getEndingLoggingStreak(days);

  return {
    id: 'logging-consistency',
    title: 'Logging Consistency',
    value: `${loggedDays}/${totalDays}`,
    subtitle:
      endingStreak > 0
        ? `${endingStreak}-day logging streak at the end of this range.`
        : 'No active logging streak in this range.',
    status: getStatusFromPercent(loggingRate),
  };
}

function buildCalorieTrendCard(days = [], previousDays = []) {
  const averageCalories = getAverageCalories(days);
  const previousAverageCalories = getAverageCalories(previousDays);
  const hasPreviousPeriodData = getLoggedEngineDays(previousDays).length > 0;
  const calorieDelta = averageCalories - previousAverageCalories;

  return {
    id: 'calorie-trend',
    title: 'Calorie Trend',
    value: formatValueWithUnit(averageCalories, 'kcal'),
    subtitle: hasPreviousPeriodData
      ? `${formatSignedCaloriesDelta(calorieDelta)} vs previous period.`
      : 'Previous period does not have enough logged days yet.',
    status: getTrendStatus(calorieDelta, hasPreviousPeriodData),
  };
}

function formatSignedCaloriesDelta(value) {
  const safeValue = Math.round(Number(value || 0));

  if (safeValue === 0) {
    return 'On target';
  }

  return `${safeValue > 0 ? '+' : '-'}${formatValueWithUnit(
    Math.abs(safeValue),
    'kcal'
  )}`;
}

function getTrendStatus(delta, hasPreviousPeriodData) {
  if (!hasPreviousPeriodData) {
    return NO_DATA_STATUS;
  }

  const safeDelta = Math.round(Number(delta || 0));

  if (Math.abs(safeDelta) <= 50) {
    return 'Stable';
  }

  return safeDelta > 0 ? 'Up' : 'Down';
}

function buildLineTrendSeries(days = [], valueKey, activeTarget = null, targetKey = '') {
  const labelMap = buildSparseLabelMap(days.map((day) => day.dayId));

  return days.map((day) => {
    const dayTarget = resolveEngineDayTarget(day, activeTarget);
    const targetValue = targetKey ? Number(dayTarget?.[targetKey] || 0) : 0;

    return {
      dayId: day.dayId,
      label: labelMap.get(day.dayId) || '',
      tooltipLabel: formatTooltipDate(day.dayId),
      value: getTrendSeriesValue(day, valueKey),
      target: targetValue > 0 ? Math.round(targetValue) : null,
    };
  });
}

function getTrendSeriesValue(day, valueKey) {
  if (valueKey === 'entryCount') {
    return Math.max(Math.round(Number(day?.entryCount || 0)), 0);
  }

  return Math.round(Number(day?.totals?.[valueKey] || 0));
}

function buildSparseLabelMap(dayIds = []) {
  const uniqueDayIds = dayIds.filter(Boolean);
  const totalDays = uniqueDayIds.length;
  const labelMap = new Map();

  if (!totalDays) {
    return labelMap;
  }

  const todayKey = getTodayKey();

  if (totalDays <= 7) {
    uniqueDayIds.forEach((dayId) => {
      labelMap.set(dayId, formatShortAxisLabel(dayId, todayKey));
    });
    return labelMap;
  }

  for (let index = 0; index < 7; index += 1) {
    const dayIndex = Math.round((index * (totalDays - 1)) / 6);
    const dayId = uniqueDayIds[dayIndex];

    if (dayId) {
      labelMap.set(dayId, formatLongAxisLabel(dayId));
    }
  }

  return labelMap;
}

function formatShortAxisLabel(dayId, todayKey) {
  if (dayId === todayKey) {
    return 'Today';
  }

  const date = parseIsoDate(dayId);
  if (!date) return '';
  return date.toLocaleDateString(undefined, { weekday: 'short' });
}

function formatLongAxisLabel(dayId) {
  const date = parseIsoDate(dayId);
  if (!date) return '';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function formatTooltipDate(dayId) {
  const date = parseIsoDate(dayId);
  if (!date) return dayId || '';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function parseIsoDate(dayId) {
  if (!dayId) return null;
  const date = new Date(`${dayId}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function getAverageMacroGrams(days = [], key) {
  const loggedDays = getLoggedEngineDays(days);

  if (!loggedDays.length) {
    return 0;
  }

  const total = loggedDays.reduce(
    (sum, day) => sum + Number(day.totals?.[key] || 0),
    0
  );

  return Math.round(total / loggedDays.length);
}

function buildMacroSplitData(days = []) {
  const totals = days.reduce(
    (sum, day) => ({
      proteinG: sum.proteinG + Number(day.totals?.proteinG || 0),
      carbsG: sum.carbsG + Number(day.totals?.carbsG || 0),
      fatG: sum.fatG + Number(day.totals?.fatG || 0),
    }),
    { proteinG: 0, carbsG: 0, fatG: 0 }
  );

  const metrics = getMacroSplitMetrics(totals);

  return {
    summary: `P${metrics[0]?.percentage || 0} • C${metrics[1]?.percentage || 0} • F${metrics[2]?.percentage || 0}`,
    data: metrics.map((metric) => ({
      id: metric.shortKey,
      label: metric.label.charAt(0) + metric.label.slice(1).toLowerCase(),
      value: metric.percentage,
      subtitle: `${Math.round(metric.grams)}g average total`,
    })),
  };
}

function buildEmptyMacroSplitData() {
  return [
    { id: 'protein', label: 'Protein', value: 0, subtitle: '0g average total' },
    { id: 'carbs', label: 'Carbs', value: 0, subtitle: '0g average total' },
    { id: 'fat', label: 'Fat', value: 0, subtitle: '0g average total' },
  ];
}

function buildMacroAverageFooterItem(key, label, averageValue, targetValue) {
  const roundedAverage = Math.round(Number(averageValue || 0));
  const roundedTarget = Math.round(Number(targetValue || 0));

  return {
    key,
    label,
    value: roundedAverage || '—',
    unit: roundedAverage ? (roundedTarget ? `g / ${roundedTarget}g` : 'g') : '',
    colorKey: key,
  };
}

function buildMacroIntakeTrendSeries(days = [], activeTarget = null) {
  const labelMap = buildSparseLabelMap(days.map((day) => day.dayId));

  return days.map((day) => {
    const dayTarget = resolveEngineDayTarget(day, activeTarget);

    return {
      dayId: day.dayId,
      label: labelMap.get(day.dayId) || '',
      tooltipLabel: formatTooltipDate(day.dayId),
      protein: Math.round(Number(day.totals?.proteinG || 0)),
      carbs: Math.round(Number(day.totals?.carbsG || 0)),
      fat: Math.round(Number(day.totals?.fatG || 0)),
      proteinTarget: dayTarget?.proteinG ? Math.round(Number(dayTarget.proteinG)) : null,
      carbsTarget: dayTarget?.carbsG ? Math.round(Number(dayTarget.carbsG)) : null,
      fatTarget: dayTarget?.fatG ? Math.round(Number(dayTarget.fatG)) : null,
      hasData: Boolean(day.isLogged),
    };
  });
}

function buildMacroSplitTrendModel(days = []) {
  const loggedDays = getLoggedEngineDays(days);
  const labelMap = buildSparseLabelMap(days.map((day) => day.dayId));
  const splitTotals = loggedDays.reduce(
    (sum, day) => {
      const proteinKcal = Number(day.totals?.proteinG || 0) * 4;
      const carbsKcal = Number(day.totals?.carbsG || 0) * 4;
      const fatKcal = Number(day.totals?.fatG || 0) * 9;

      return {
        protein: sum.protein + proteinKcal,
        carbs: sum.carbs + carbsKcal,
        fat: sum.fat + fatKcal,
      };
    },
    { protein: 0, carbs: 0, fat: 0 }
  );
  const splitTotal = splitTotals.protein + splitTotals.carbs + splitTotals.fat;
  const split = splitTotal > 0
    ? {
        protein: Math.round((splitTotals.protein / splitTotal) * 100),
        carbs: Math.round((splitTotals.carbs / splitTotal) * 100),
        fat: Math.round((splitTotals.fat / splitTotal) * 100),
      }
    : { protein: 0, carbs: 0, fat: 0 };

  return {
    summary: `P${split.protein} • C${split.carbs} • F${split.fat}`,
    data: days.map((day) => ({
      dayId: day.dayId,
      label: labelMap.get(day.dayId) || '',
      tooltipLabel: formatTooltipDate(day.dayId),
      protein: Math.round(Number(day.totals?.proteinG || 0) * 4),
      carbs: Math.round(Number(day.totals?.carbsG || 0) * 4),
      fat: Math.round(Number(day.totals?.fatG || 0) * 9),
      hasData: Boolean(day.isLogged),
    })),
    footerItems: [
      { key: 'protein', label: 'Protein', value: split.protein || '—', unit: split.protein ? '%' : '', colorKey: 'protein' },
      { key: 'carbs', label: 'Carbs', value: split.carbs || '—', unit: split.carbs ? '%' : '', colorKey: 'carbs' },
      { key: 'fat', label: 'Fat', value: split.fat || '—', unit: split.fat ? '%' : '', colorKey: 'fat' },
    ],
  };
}


function buildWeightAnalysisTrendModel(days = [], tdee = 0) {
  const loggedDays = getLoggedEngineDays(days);
  const fallbackTdee = Math.round(Number(tdee || 0));
  const labelMap = buildSparseLabelMap(days.map((day) => day.dayId));
  const balanceValues = loggedDays
    .map((day) => {
      const dayTdee = resolveEngineDayTdee(day, fallbackTdee);
      return dayTdee ? Math.round(Number(day.totals?.kcal || 0) - dayTdee) : null;
    })
    .filter((value) => value !== null);
  const averageBalance = balanceValues.length
    ? Math.round(balanceValues.reduce((sum, value) => sum + value, 0) / balanceValues.length)
    : 0;
  const projectedWeeklyKg = balanceValues.length
    ? Math.round(((averageBalance * 7) / KCAL_PER_KG_BODY_WEIGHT_ESTIMATE) * 10) / 10
    : 0;
  const status = getWeightBalanceStatus(averageBalance, balanceValues.length, fallbackTdee || 1);
  const balanceLabel = formatSignedWholeNumber(averageBalance, Boolean(balanceValues.length));
  const projectedLabel = formatSignedDecimal(projectedWeeklyKg, Boolean(balanceValues.length));

  return {
    summary: balanceValues.length
      ? `${status} · ${projectedLabel} kg/week`
      : 'No weight estimate',
    data: days.map((day) => {
      const intake = Math.round(Number(day.totals?.kcal || 0));
      const dayTdee = resolveEngineDayTdee(day, fallbackTdee);
      const balance = dayTdee && day.isLogged ? Math.round(intake - dayTdee) : null;
      const projectedKg = balance === null
        ? null
        : Math.round(((balance * 7) / KCAL_PER_KG_BODY_WEIGHT_ESTIMATE) * 10) / 10;

      return {
        dayId: day.dayId,
        label: labelMap.get(day.dayId) || '',
        tooltipLabel: formatTooltipDate(day.dayId),
        value: balance === null ? 0 : balance,
        intake,
        burn: dayTdee || null,
        balance,
        projectedKg,
        hasData: Boolean(day.isLogged),
      };
    }),
    footerItems: [
      { key: 'balance', label: 'Balance', value: balanceLabel, unit: balanceLabel !== '—' ? 'kcal/day' : '', colorKey: 'balance' },
      { key: 'projected', label: 'Projected', value: projectedLabel, unit: projectedLabel !== '—' ? 'kg/wk' : '', colorKey: 'projected' },
      { key: 'status', label: 'Status', value: status, colorKey: 'status' },
    ],
  };
}

function getWeightBalanceStatus(averageBalance = 0, loggedDayCount = 0, tdee = 0) {
  if (!loggedDayCount || !tdee) {
    return 'No data';
  }

  if (averageBalance <= -MAINTENANCE_BALANCE_BAND_KCAL) {
    return 'Deficit';
  }

  if (averageBalance >= MAINTENANCE_BALANCE_BAND_KCAL) {
    return 'Surplus';
  }

  return 'Neutral';
}

function formatSignedWholeNumber(value = 0, hasData = false) {
  if (!hasData) {
    return '—';
  }

  const roundedValue = Math.round(Number(value || 0));

  if (roundedValue > 0) {
    return `+${roundedValue}`;
  }

  return `${roundedValue}`;
}

function formatSignedDecimal(value = 0, hasData = false) {
  if (!hasData) {
    return '—';
  }

  const roundedValue = Math.round(Number(value || 0) * 10) / 10;

  if (roundedValue > 0) {
    return `+${roundedValue.toFixed(1)}`;
  }

  return roundedValue.toFixed(1);
}

function buildMacroAdherenceTrendModel(days = [], activeTarget = null) {
  const labelMap = buildSparseLabelMap(days.map((day) => day.dayId));
  const dayMetrics = days.map((day) => {
    const hasData = Boolean(day.isLogged);
    const dayTarget = resolveEngineDayTarget(day, activeTarget);

    return {
      dayId: day.dayId,
      label: labelMap.get(day.dayId) || '',
      tooltipLabel: formatTooltipDate(day.dayId),
      protein: hasData ? computeEngineStrictAdherencePercent(day.totals?.proteinG, dayTarget?.proteinG) : 0,
      carbs: hasData ? computeEngineStrictAdherencePercent(day.totals?.carbsG, dayTarget?.carbsG) : 0,
      fat: hasData ? computeEngineStrictAdherencePercent(day.totals?.fatG, dayTarget?.fatG) : 0,
      hasData,
    };
  });
  const loggedMetrics = dayMetrics.filter((day) => day.hasData);
  const average = loggedMetrics.length
    ? loggedMetrics.reduce(
        (sum, day) => ({
          protein: sum.protein + day.protein,
          carbs: sum.carbs + day.carbs,
          fat: sum.fat + day.fat,
        }),
        { protein: 0, carbs: 0, fat: 0 }
      )
    : { protein: 0, carbs: 0, fat: 0 };
  const protein = loggedMetrics.length ? Math.round(average.protein / loggedMetrics.length) : 0;
  const carbs = loggedMetrics.length ? Math.round(average.carbs / loggedMetrics.length) : 0;
  const fat = loggedMetrics.length ? Math.round(average.fat / loggedMetrics.length) : 0;

  return {
    days: dayMetrics,
    protein,
    carbs,
    fat,
    overall: loggedMetrics.length ? Math.round((protein + carbs + fat) / 3) : 0,
    footerItems: [
      { key: 'protein', label: 'Protein', value: protein || '—', unit: protein ? '%' : '', colorKey: 'protein' },
      { key: 'carbs', label: 'Carbs', value: carbs || '—', unit: carbs ? '%' : '', colorKey: 'carbs' },
      { key: 'fat', label: 'Fat', value: fat || '—', unit: fat ? '%' : '', colorKey: 'fat' },
    ],
  };
}

function buildEmptyTrendCards() {
  return [
    {
      id: 'calorie-trend-chart',
      title: 'Calorie Trend',
      meta: 'No data',
      value: '0kcal avg',
      subtitle: 'No daily data in this range yet.',
      chartType: 'calorie-trend',
      unit: 'kcal',
      targetValue: 0,
      data: [],
      footerItems: [
        { key: 'daily-average', label: 'Daily Avg.', value: '—' },
        { key: 'target', label: 'Target', value: '—' },
        { key: 'streak', label: 'Streak', value: 0, unit: 'day', iconKey: 'streak' },
      ],
    },
    {
      id: 'macro-intake-trend-chart',
      title: 'Macro Trend',
      meta: 'No data',
      value: 'No data',
      subtitle: 'No macro data in this range yet.',
      chartType: 'macro-intake-trend',
      unit: 'g',
      targetValues: { protein: 0, carbs: 0, fat: 0 },
      data: [],
      footerItems: [
        { key: 'protein', label: 'Protein', value: '—', colorKey: 'protein' },
        { key: 'carbs', label: 'Carbs', value: '—', colorKey: 'carbs' },
        { key: 'fat', label: 'Fat', value: '—', colorKey: 'fat' },
      ],
    },
    {
      id: 'macro-split-trend-chart',
      title: 'Macro Split Trend',
      meta: 'No data',
      value: 'P0 • C0 • F0',
      subtitle: 'No macro data in this range yet.',
      chartType: 'macro-split-trend',
      data: [],
      footerItems: [
        { key: 'protein', label: 'Protein', value: '—', colorKey: 'protein' },
        { key: 'carbs', label: 'Carbs', value: '—', colorKey: 'carbs' },
        { key: 'fat', label: 'Fat', value: '—', colorKey: 'fat' },
      ],
    },
    {
      id: 'macro-adherence-chart',
      title: 'Macro Adherence',
      meta: 'No data',
      value: '0% overall',
      subtitle: 'No macro data in this range yet.',
      chartType: 'macro-adherence-trend',
      data: [],
      footerItems: [
        { key: 'protein', label: 'Protein', value: '—', colorKey: 'protein' },
        { key: 'carbs', label: 'Carbs', value: '—', colorKey: 'carbs' },
        { key: 'fat', label: 'Fat', value: '—', colorKey: 'fat' },
      ],
    },
    {
      id: 'consistency-adherence-chart',
      title: 'Consistency & Adherence',
      meta: 'No data',
      value: '0% consistency',
      subtitle: 'No logged days in this range yet.',
      chartType: 'consistency-adherence-trend',
      data: [],
      footerItems: [
        { key: 'logged', label: 'Logged', value: '0/0' },
        { key: 'consistency', label: 'Consistency', value: '—', colorKey: 'consistency' },
        { key: 'adherence', label: 'Adherence', value: '—', colorKey: 'adherence' },
      ],
    },
    {
      id: 'weight-analysis-chart',
      title: 'Weight Analysis',
      meta: 'No data',
      value: 'No data',
      subtitle: 'Compare calorie intake against your estimated daily burn.',
      chartType: 'weight-analysis-trend',
      unit: 'kcal',
      targetValue: 0,
      data: [],
      footerItems: [
        { key: 'intake', label: 'Intake', value: '—', colorKey: 'calories' },
        { key: 'burn', label: 'TDEE', value: '—', colorKey: 'burn' },
        { key: 'balance', label: 'Balance', value: '—', colorKey: 'balance' },
      ],
    },
  ];
}


function buildEmptyHighlightCards() {
  return [
    {
      id: 'calorie-adherence',
      title: 'Calorie Adherence',
      value: '0%',
      subtitle: 'No logged days in this range yet.',
      status: NO_DATA_STATUS,
    },
    {
      id: 'protein-consistency',
      title: 'Protein Consistency',
      value: '0%',
      subtitle: 'No protein target or logged days in this range yet.',
      status: NO_DATA_STATUS,
    },
    {
      id: 'logging-consistency',
      title: 'Logging Consistency',
      value: '0/0',
      subtitle: 'No range selected yet.',
      status: NO_DATA_STATUS,
    },
    {
      id: 'calorie-trend',
      title: 'Calorie Trend',
      value: formatValueWithUnit(0, 'kcal'),
      subtitle: 'Previous period does not have enough logged days yet.',
      status: NO_DATA_STATUS,
    },
  ];
}
