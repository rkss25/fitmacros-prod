import { enumerateDayKeys, toIsoDayKey } from '../../../lib/utils/date';
import {
  buildEngineRangeContext,
  getLoggedEngineDays,
  resolveEngineDayTarget,
  resolveEngineDayTdee,
} from '../dailyContext/dailyContext.js';
import { buildMetabolismDataQuality, getObservedTdeeConfidence } from './metabolismDataQuality.js';
import { buildMetabolismEvidence } from './metabolismSignals.js';

const KCAL_PER_KG_BODY_WEIGHT = 7700;
const MIN_EVIDENCE_DAYS = 14;
const MIN_LOGGED_DAYS = 10;
const MIN_LOGGING_COVERAGE = 70;
const MIN_WEIGHT_ENTRIES = 8;
const MIN_WINDOW_WEIGHT_ENTRIES = 3;
const MIN_WEIGHT_ELAPSED_DAYS = 7;
const MIN_PLAUSIBLE_TDEE = 900;
const MAX_PLAUSIBLE_TDEE = 6500;

function toFiniteNumber(value, fallback = 0) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
}

function round(value, precision = 0) {
  const factor = 10 ** precision;
  return Math.round(toFiniteNumber(value, 0) * factor) / factor;
}

function average(values = []) {
  const safeValues = values.map((value) => Number(value)).filter(Number.isFinite);
  if (!safeValues.length) return null;
  return safeValues.reduce((sum, value) => sum + value, 0) / safeValues.length;
}

function buildDayIndexMap(startDate = '', endDate = '') {
  return new Map(enumerateDayKeys(startDate, endDate).map((dayId, index) => [dayId, index]));
}

function normalizeWeightHistory(weightHistory = [], startDate = '', endDate = '') {
  const byDay = new Map();

  (Array.isArray(weightHistory) ? weightHistory : []).forEach((entry) => {
    const dayId = toIsoDayKey(entry?.dayId || entry?.date || entry);
    const weightKg = Number(entry?.weightKg ?? entry?.weight ?? entry?.value);
    if (!dayId || !Number.isFinite(weightKg) || weightKg <= 0) return;
    if (startDate && dayId < startDate) return;
    if (endDate && dayId > endDate) return;
    byDay.set(dayId, { dayId, weightKg: round(weightKg, 3) });
  });

  return Array.from(byDay.values()).sort((left, right) => left.dayId.localeCompare(right.dayId));
}

function getWindowEntries(entries = [], dayIds = []) {
  const allowed = new Set(dayIds);
  return entries.filter((entry) => allowed.has(entry.dayId));
}

function getMeanDayIndex(entries = [], dayIndexMap = new Map()) {
  return average(entries.map((entry) => dayIndexMap.get(entry.dayId)).filter(Number.isFinite));
}

function getLinearResidualStdDev(entries = [], dayIndexMap = new Map()) {
  if (entries.length < 3) return null;
  const points = entries
    .map((entry) => ({ x: dayIndexMap.get(entry.dayId), y: Number(entry.weightKg) }))
    .filter((point) => Number.isFinite(point.x) && Number.isFinite(point.y));
  if (points.length < 3) return null;

  const meanX = average(points.map((point) => point.x));
  const meanY = average(points.map((point) => point.y));
  const denominator = points.reduce((sum, point) => sum + ((point.x - meanX) ** 2), 0);
  const slope = denominator > 0
    ? points.reduce((sum, point) => sum + ((point.x - meanX) * (point.y - meanY)), 0) / denominator
    : 0;
  const intercept = meanY - (slope * meanX);
  const residualVariance = points.reduce((sum, point) => {
    const residual = point.y - (intercept + (slope * point.x));
    return sum + (residual ** 2);
  }, 0) / points.length;

  return Math.sqrt(residualVariance);
}

function countDistinctResolvedValues(days = [], resolver) {
  const values = new Set(
    days
      .map((day) => resolver(day))
      .filter((value) => value !== null && value !== undefined && value !== '')
      .map((value) => String(value))
  );
  return Math.max(values.size - 1, 0);
}

function getTargetSignature(target = null) {
  if (!target) return '';
  return [target.kcal, target.proteinG, target.carbsG, target.fatG, target.goal]
    .map((value) => String(value ?? ''))
    .join('|');
}

function getRecommendedUse(status = 'insufficient', confidence = 'insufficient') {
  if (status !== 'available') return 'formula_tdee_only';
  if (confidence === 'high') return 'scenario_input_eligible';
  if (confidence === 'moderate') return 'supporting_evidence';
  return 'context_only';
}

function buildBaseMetabolismResult({ formulaTdee = null, status = 'insufficient', reasons = [] } = {}) {
  return {
    status,
    formulaTdee,
    effectiveTdee: formulaTdee,
    effectiveTdeeSource: formulaTdee ? 'formula' : 'none',
    observedTdeeEstimate: null,
    confidence: 'insufficient',
    confidenceScore: 0,
    differenceFromFormulaKcal: null,
    differenceFromFormulaPercent: null,
    evidenceWindow: {
      startDate: '',
      endDate: '',
      label: '',
      days: 0,
      totalDays: 0,
      loggedDays: 0,
      weightEntryCount: 0,
      earlyWindowEntryCount: 0,
      lateWindowEntryCount: 0,
      elapsedDays: 0,
    },
    energyBalance: {
      averageLoggedIntakeKcal: null,
      weightDeltaKg: null,
      estimatedDailyWeightChangeKg: null,
      estimatedDailyEnergyChangeKcal: null,
      kcalPerKgAssumption: KCAL_PER_KG_BODY_WEIGHT,
    },
    dataQuality: {
      label: 'none',
      score: 0,
      loggingCoverage: 0,
      loggedDays: 0,
      totalDays: 0,
      weightEntryCount: 0,
      earlyWindowEntryCount: 0,
      lateWindowEntryCount: 0,
      weightResidualStdDevKg: null,
      targetChangeCount: 0,
      physiologyChangeCount: 0,
      reasons: Array.from(new Set(reasons)),
    },
    reasons: Array.from(new Set(reasons)),
    recommendedUse: 'formula_tdee_only',
    canInformRecommendations: false,
    canOverrideFormulaTdee: false,
    canTriggerTargetChangeAlone: false,
    evidenceIds: [],
    signalIds: [],
    evidence: {
      signals: [],
      evidence: [],
      signalIds: [],
      evidenceIds: [],
      dataQuality: null,
    },
  };
}

function attachMetabolismEvidence(result = {}) {
  const evidence = buildMetabolismEvidence(result);
  return {
    ...result,
    evidenceIds: evidence.evidenceIds,
    signalIds: evidence.signalIds,
    evidence,
  };
}

export function computeObservedTdeeEstimate({
  physiology = null,
  execution = null,
  dailyLogs = [],
  weightHistory = [],
  dateRange = null,
  todayKey = '',
  activeTarget = null,
} = {}) {
  const formulaTdee = Number(physiology?.tdee) > 0 ? round(physiology.tdee, 0) : null;
  const base = buildBaseMetabolismResult({ formulaTdee });
  const rangeContext = buildEngineRangeContext({ dailyLogs, dateRange, todayKey });
  const startDate = execution?.range?.startDate || rangeContext.startDate || '';
  const endDate = execution?.range?.endDate || rangeContext.endDate || '';
  const totalDays = Number(execution?.range?.totalDays ?? rangeContext.totalDays ?? 0);
  const loggedDays = Number(execution?.actual?.loggedDays ?? rangeContext.loggedDays ?? 0);
  const loggingCoverage = Number(execution?.reliability?.loggingCoverage ?? rangeContext.coverage ?? 0);
  const averageLoggedIntakeKcal = Number(execution?.actual?.averageLoggedKcal);
  const normalizedWeights = normalizeWeightHistory(weightHistory, startDate, endDate);
  const dayIds = startDate && endDate ? enumerateDayKeys(startDate, endDate) : [];
  const earlyDayIds = dayIds.slice(0, 7);
  const lateDayIds = dayIds.slice(-7);
  const earlyWeightEntries = getWindowEntries(normalizedWeights, earlyDayIds);
  const lateWeightEntries = getWindowEntries(normalizedWeights, lateDayIds);
  const dayIndexMap = buildDayIndexMap(startDate, endDate);
  const earlyAverageWeight = average(earlyWeightEntries.map((entry) => entry.weightKg));
  const lateAverageWeight = average(lateWeightEntries.map((entry) => entry.weightKg));
  const earlyMeanDayIndex = getMeanDayIndex(earlyWeightEntries, dayIndexMap);
  const lateMeanDayIndex = getMeanDayIndex(lateWeightEntries, dayIndexMap);
  const elapsedDays = Number.isFinite(earlyMeanDayIndex) && Number.isFinite(lateMeanDayIndex)
    ? round(lateMeanDayIndex - earlyMeanDayIndex, 2)
    : 0;
  const weightResidualStdDevKg = getLinearResidualStdDev(normalizedWeights, dayIndexMap);
  const loggedRangeDays = getLoggedEngineDays(rangeContext.days);
  const targetChangeCount = countDistinctResolvedValues(
    loggedRangeDays,
    (day) => getTargetSignature(resolveEngineDayTarget(day, activeTarget))
  );
  const physiologyChangeCount = countDistinctResolvedValues(
    loggedRangeDays,
    (day) => resolveEngineDayTdee(day, formulaTdee || 0) || ''
  );
  const blockers = [];

  if (!formulaTdee) blockers.push('formula_tdee_missing');
  if (totalDays < MIN_EVIDENCE_DAYS) blockers.push('observed_tdee_window_too_short');
  if (loggedDays < MIN_LOGGED_DAYS) blockers.push('observed_tdee_insufficient_logged_days');
  if (loggingCoverage < MIN_LOGGING_COVERAGE) blockers.push('observed_tdee_logging_coverage_too_low');
  if (!execution?.reliability?.canUseActualIntake) blockers.push('observed_tdee_execution_reliability_insufficient');
  if (!Number.isFinite(averageLoggedIntakeKcal) || averageLoggedIntakeKcal <= 0) blockers.push('observed_tdee_logged_intake_missing');
  if (normalizedWeights.length < MIN_WEIGHT_ENTRIES) blockers.push('observed_tdee_insufficient_weight_entries');
  if (earlyWeightEntries.length < MIN_WINDOW_WEIGHT_ENTRIES) blockers.push('observed_tdee_insufficient_early_weight_entries');
  if (lateWeightEntries.length < MIN_WINDOW_WEIGHT_ENTRIES) blockers.push('observed_tdee_insufficient_late_weight_entries');
  if (elapsedDays < MIN_WEIGHT_ELAPSED_DAYS) blockers.push('observed_tdee_weight_window_too_short');

  const commonWindow = {
    startDate,
    endDate,
    label: startDate && endDate ? `${startDate}:${endDate}` : '',
    days: totalDays,
    totalDays,
    loggedDays,
    weightEntryCount: normalizedWeights.length,
    earlyWindowEntryCount: earlyWeightEntries.length,
    lateWindowEntryCount: lateWeightEntries.length,
    elapsedDays,
  };

  if (blockers.length) {
    const dataQuality = buildMetabolismDataQuality({
      status: 'insufficient',
      loggingCoverage,
      loggedDays,
      totalDays,
      weightEntryCount: normalizedWeights.length,
      earlyWindowEntryCount: earlyWeightEntries.length,
      lateWindowEntryCount: lateWeightEntries.length,
      weightResidualStdDevKg,
      targetChangeCount,
      physiologyChangeCount,
      reasons: blockers,
    });

    return attachMetabolismEvidence({
      ...base,
      evidenceWindow: commonWindow,
      energyBalance: {
        ...base.energyBalance,
        averageLoggedIntakeKcal: Number.isFinite(averageLoggedIntakeKcal) ? round(averageLoggedIntakeKcal, 0) : null,
      },
      dataQuality,
      confidenceScore: dataQuality.score,
      reasons: Array.from(new Set([...blockers, ...dataQuality.reasons])),
    });
  }

  const weightDeltaKg = round(lateAverageWeight - earlyAverageWeight, 3);
  const estimatedDailyWeightChangeKg = round(weightDeltaKg / elapsedDays, 5);
  const estimatedDailyEnergyChangeKcal = round(estimatedDailyWeightChangeKg * KCAL_PER_KG_BODY_WEIGHT, 0);
  const observedTdeeEstimate = round(averageLoggedIntakeKcal - estimatedDailyEnergyChangeKcal, 0);
  const referenceWeightKg = average(normalizedWeights.map((entry) => entry.weightKg));
  const weeklyWeightChangePercent = referenceWeightKg > 0
    ? Math.abs((estimatedDailyWeightChangeKg * 7) / referenceWeightKg)
    : 0;
  const differenceFromFormulaKcal = formulaTdee
    ? round(observedTdeeEstimate - formulaTdee, 0)
    : null;
  const differenceFromFormulaPercent = formulaTdee
    ? round(differenceFromFormulaKcal / formulaTdee, 3)
    : null;
  const plausibilityReasons = [];

  if (observedTdeeEstimate < MIN_PLAUSIBLE_TDEE || observedTdeeEstimate > MAX_PLAUSIBLE_TDEE) {
    plausibilityReasons.push('observed_tdee_outside_hard_plausibility_range');
  }
  if (Number(physiology?.bmr) > 0 && observedTdeeEstimate < Number(physiology.bmr) * 0.9) {
    plausibilityReasons.push('observed_tdee_below_plausible_bmr_relationship');
  }
  if (weeklyWeightChangePercent > 0.025) {
    plausibilityReasons.push('observed_tdee_weight_change_rate_implausible');
  }
  if (
    formulaTdee &&
    Math.abs(differenceFromFormulaKcal) > Math.max(1200, formulaTdee * 0.5)
  ) {
    plausibilityReasons.push('observed_tdee_diverges_implausibly_from_formula');
  }

  const status = plausibilityReasons.length ? 'rejected' : 'available';
  const dataQuality = buildMetabolismDataQuality({
    status,
    loggingCoverage,
    loggedDays,
    totalDays,
    weightEntryCount: normalizedWeights.length,
    earlyWindowEntryCount: earlyWeightEntries.length,
    lateWindowEntryCount: lateWeightEntries.length,
    weightResidualStdDevKg,
    targetChangeCount,
    physiologyChangeCount,
    reasons: plausibilityReasons,
  });
  const confidence = getObservedTdeeConfidence({
    status,
    score: dataQuality.score,
    totalDays,
    loggedDays,
    weightEntryCount: normalizedWeights.length,
  });
  const canInformRecommendations = status === 'available' && ['moderate', 'high'].includes(confidence);
  const recommendedUse = getRecommendedUse(status, confidence);

  return attachMetabolismEvidence({
    ...base,
    status,
    observedTdeeEstimate: status === 'available' ? observedTdeeEstimate : null,
    confidence,
    confidenceScore: dataQuality.score,
    differenceFromFormulaKcal: status === 'available' ? differenceFromFormulaKcal : null,
    differenceFromFormulaPercent: status === 'available' ? differenceFromFormulaPercent : null,
    evidenceWindow: commonWindow,
    energyBalance: {
      averageLoggedIntakeKcal: round(averageLoggedIntakeKcal, 0),
      weightDeltaKg,
      estimatedDailyWeightChangeKg,
      estimatedDailyEnergyChangeKcal,
      kcalPerKgAssumption: KCAL_PER_KG_BODY_WEIGHT,
    },
    dataQuality,
    reasons: Array.from(new Set([...plausibilityReasons, ...dataQuality.reasons])),
    recommendedUse,
    canInformRecommendations,
  });
}

export function buildEngineMetabolismState(input = {}) {
  return computeObservedTdeeEstimate(input);
}
