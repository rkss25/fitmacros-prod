import { enumerateDayKeys, getTodayKey, toIsoDayKey } from '../../../lib/utils/date';
import { shiftIsoDate } from '../../../lib/utils/dateRange';

function round(value, precision = 2) {
  const factor = 10 ** precision;
  return Math.round(Number(value || 0) * factor) / factor;
}

function clamp(value, min, max) {
  return Math.min(Math.max(Number(value || 0), min), max);
}

function normalizeWeightEntry(entry) {
  const dayId = toIsoDayKey(entry?.dayId || entry?.date || entry);
  const weightKg = Number(entry?.weightKg ?? entry?.weight ?? entry?.value);

  if (!dayId || !Number.isFinite(weightKg) || weightKg <= 0) {
    return null;
  }

  return {
    dayId,
    weightKg: round(weightKg, 2),
  };
}

function averageWeight(entries = []) {
  if (!entries.length) {
    return null;
  }

  const total = entries.reduce((sum, entry) => sum + Number(entry?.weightKg || 0), 0);
  return round(total / entries.length, 2);
}

export function getEngineWeightTrend({ weightHistory = [], todayKey = getTodayKey() } = {}) {
  const resolvedTodayKey = toIsoDayKey(todayKey) || getTodayKey();
  const startDayKey = shiftIsoDate(resolvedTodayKey, -13);
  const last14Days = enumerateDayKeys(startDayKey, resolvedTodayKey);
  const latestWindowKeys = last14Days.slice(-7);
  const priorWindowKeys = last14Days.slice(0, 7);

  const normalizedEntries = (Array.isArray(weightHistory) ? weightHistory : [])
    .map((entry) => normalizeWeightEntry(entry))
    .filter(Boolean)
    .filter((entry) => entry.dayId >= startDayKey && entry.dayId <= resolvedTodayKey);

  const entryMap = new Map(normalizedEntries.map((entry) => [entry.dayId, entry]));
  const latestWindowEntries = latestWindowKeys.map((dayId) => entryMap.get(dayId)).filter(Boolean);
  const priorWindowEntries = priorWindowKeys.map((dayId) => entryMap.get(dayId)).filter(Boolean);
  const validEntryCount = normalizedEntries.length;
  const reasons = [];

  if (validEntryCount < 8) {
    reasons.push('insufficient_weight_entries_last_14_days');
  }
  if (latestWindowEntries.length < 4) {
    reasons.push('insufficient_latest_window_entries');
  }
  if (priorWindowEntries.length < 4) {
    reasons.push('insufficient_prior_window_entries');
  }

  const ready = reasons.length === 0;
  const latest7DayAvg = averageWeight(latestWindowEntries);
  const prior7DayAvg = averageWeight(priorWindowEntries);
  const deltaKg = ready ? round(latest7DayAvg - prior7DayAvg, 2) : null;
  const deltaPercent = ready && prior7DayAvg > 0 ? round(deltaKg / prior7DayAvg, 4) : null;

  let direction = null;
  if (ready) {
    if (deltaKg < -0.1) {
      direction = 'down';
    } else if (deltaKg > 0.1) {
      direction = 'up';
    } else {
      direction = 'flat';
    }
  }

  return {
    ready,
    direction,
    latest7DayAvg: ready ? latest7DayAvg : latest7DayAvg,
    prior7DayAvg: ready ? prior7DayAvg : prior7DayAvg,
    deltaKg,
    deltaPercent,
    reasons,
    validEntryCount,
    latestWindowEntryCount: latestWindowEntries.length,
    priorWindowEntryCount: priorWindowEntries.length,
    loggingCoverageScoreForTrend: clamp(validEntryCount / 14 * 100, 0, 100),
  };
}

export function computeEngineProgress({ weightHistory = [], todayKey = getTodayKey() } = {}) {
  return {
    weightTrend: getEngineWeightTrend({ weightHistory, todayKey }),
  };
}
