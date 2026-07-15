import {
  buildEngineRangeContext,
  getLoggedEngineDays,
  resolveEngineDayTarget,
} from '../dailyContext/dailyContext.js';
import { buildExecutionReliability } from './executionReliability.js';

function toFiniteNumber(value, fallback = 0) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
}

function round(value, precision = 0) {
  const factor = 10 ** precision;
  return Math.round(toFiniteNumber(value, 0) * factor) / factor;
}

function createEmptyTotals(fallback = null) {
  return {
    kcal: fallback,
    proteinG: fallback,
    carbsG: fallback,
    fatG: fallback,
  };
}

function sumDayTotals(days = []) {
  return (Array.isArray(days) ? days : []).reduce(
    (totals, day) => ({
      kcal: totals.kcal + toFiniteNumber(day?.totals?.kcal, 0),
      proteinG: totals.proteinG + toFiniteNumber(day?.totals?.proteinG, 0),
      carbsG: totals.carbsG + toFiniteNumber(day?.totals?.carbsG, 0),
      fatG: totals.fatG + toFiniteNumber(day?.totals?.fatG, 0),
    }),
    createEmptyTotals(0)
  );
}

function averageTotals(totals = {}, count = 0) {
  const safeCount = Math.max(round(count, 0), 0);

  if (!safeCount) {
    return createEmptyTotals(null);
  }

  return {
    kcal: round(toFiniteNumber(totals.kcal, 0) / safeCount, 0),
    proteinG: round(toFiniteNumber(totals.proteinG, 0) / safeCount, 0),
    carbsG: round(toFiniteNumber(totals.carbsG, 0) / safeCount, 0),
    fatG: round(toFiniteNumber(totals.fatG, 0) / safeCount, 0),
  };
}

function getTargetTotalsForDays(days = [], activeTarget = null) {
  const targetDays = (Array.isArray(days) ? days : [])
    .map((day) => resolveEngineDayTarget(day, activeTarget))
    .filter((target) => target && toFiniteNumber(target.kcal, 0) > 0);

  if (!targetDays.length && activeTarget) {
    return {
      totals: {
        kcal: toFiniteNumber(activeTarget.kcal, 0),
        proteinG: toFiniteNumber(activeTarget.proteinG, 0),
        carbsG: toFiniteNumber(activeTarget.carbsG, 0),
        fatG: toFiniteNumber(activeTarget.fatG, 0),
      },
      count: toFiniteNumber(activeTarget.kcal, 0) > 0 ? 1 : 0,
      source: 'active_target_fallback',
    };
  }

  return {
    totals: targetDays.reduce(
      (totals, target) => ({
        kcal: totals.kcal + toFiniteNumber(target.kcal, 0),
        proteinG: totals.proteinG + toFiniteNumber(target.proteinG, 0),
        carbsG: totals.carbsG + toFiniteNumber(target.carbsG, 0),
        fatG: totals.fatG + toFiniteNumber(target.fatG, 0),
      }),
      createEmptyTotals(0)
    ),
    count: targetDays.length,
    source: targetDays.length ? 'daily_context_targets' : 'none',
  };
}

function buildDelta(actualValue = null, plannedValue = null) {
  if (actualValue === null || actualValue === undefined || plannedValue === null || plannedValue === undefined) {
    return null;
  }

  return round(toFiniteNumber(actualValue, 0) - toFiniteNumber(plannedValue, 0), 0);
}

function buildOutcomeState(progress = null) {
  const weightTrend = progress?.weightTrend || null;
  const ready = Boolean(weightTrend?.ready);

  return {
    weightTrendReady: ready,
    weightTrendDirection: ready ? weightTrend?.direction || null : null,
    deltaKg: ready ? weightTrend?.deltaKg ?? null : null,
    confidence: ready ? 'available' : 'missing',
    reasons: ready ? [] : ['weight_trend_missing'],
  };
}

export function buildEngineExecutionState({
  dailyLogs = [],
  dateRange = null,
  todayKey = '',
  activeTarget = null,
  progress = null,
} = {}) {
  const rangeContext = buildEngineRangeContext({
    dailyLogs,
    dateRange,
    todayKey,
  });
  const loggedDays = getLoggedEngineDays(rangeContext.days);
  const planComparisonDays = loggedDays.length ? loggedDays : rangeContext.days;
  const targetSummary = getTargetTotalsForDays(planComparisonDays, activeTarget);
  const actualTotals = sumDayTotals(loggedDays);
  const actualAverages = averageTotals(actualTotals, loggedDays.length);
  const plannedAverages = averageTotals(targetSummary.totals, targetSummary.count);
  const reliability = buildExecutionReliability({
    loggingCoverage: rangeContext.coverage,
    loggedDays: rangeContext.loggedDays,
    totalDays: rangeContext.totalDays,
    targetSnapshotCoverage: rangeContext.targetSnapshotCoveragePercent,
    physiologySnapshotCoverage: rangeContext.physiologySnapshotCoveragePercent,
  });

  return {
    range: {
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
    planned: {
      averageTargetKcal: plannedAverages.kcal,
      averageProteinG: plannedAverages.proteinG,
      averageCarbsG: plannedAverages.carbsG,
      averageFatG: plannedAverages.fatG,
      evaluatedDays: targetSummary.count,
      source: targetSummary.source,
    },
    actual: {
      averageLoggedKcal: actualAverages.kcal,
      averageLoggedProteinG: actualAverages.proteinG,
      averageLoggedCarbsG: actualAverages.carbsG,
      averageLoggedFatG: actualAverages.fatG,
      loggedDays: loggedDays.length,
      totalDays: rangeContext.totalDays,
      totals: loggedDays.length ? actualTotals : createEmptyTotals(null),
    },
    reliability,
    deltas: {
      kcalVsTarget: buildDelta(actualAverages.kcal, plannedAverages.kcal),
      proteinVsTarget: buildDelta(actualAverages.proteinG, plannedAverages.proteinG),
      carbsVsTarget: buildDelta(actualAverages.carbsG, plannedAverages.carbsG),
      fatVsTarget: buildDelta(actualAverages.fatG, plannedAverages.fatG),
    },
    outcome: buildOutcomeState(progress),
  };
}
