import {
  normalizeDailyContextSnapshot,
  normalizeDaySummary,
  normalizeDayTotals,
} from '../../../domain/dailyLogs';
import { enumerateDayKeys } from '../../../lib/utils/date';
import { normalizeEngineTargetInput } from '../normalization/normalize';

function toSafeNumber(value, fallback = 0) {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : fallback;
}

function toWholeNumber(value, fallback = 0) {
  return Math.max(Math.round(toSafeNumber(value, fallback)), 0);
}

function normalizeEngineContextTarget(target = null) {
  const normalizedTarget = normalizeEngineTargetInput(target);

  if (!normalizedTarget || !toWholeNumber(normalizedTarget.kcal)) {
    return null;
  }

  return {
    ...normalizedTarget,
    targetId: String(normalizedTarget.targetId || normalizedTarget.id || '').trim(),
    effectiveFromDayKey: String(normalizedTarget.effectiveFromDayKey || '').trim(),
  };
}

function normalizeEngineContextPhysiology(physiology = null) {
  if (!physiology || typeof physiology !== 'object') {
    return null;
  }

  const tdee = toWholeNumber(physiology.tdee);

  if (!tdee) {
    return null;
  }

  return {
    bmr: toWholeNumber(physiology.bmr),
    tdee,
    currentWeightKg: Math.max(toSafeNumber(physiology.currentWeightKg ?? physiology.weightKg, 0), 0),
    activityLevel: String(physiology.activityLevel || '').trim(),
    goal: String(physiology.goal || '').trim(),
  };
}

function normalizeEngineDateRange(range = null, todayKey = '') {
  const startDate = String(range?.startDate || todayKey || '').trim();
  const endDate = String(range?.endDate || todayKey || '').trim();
  const dayIds = startDate && endDate ? enumerateDayKeys(startDate, endDate) : [];

  return {
    startDate: dayIds[0] || '',
    endDate: dayIds[dayIds.length - 1] || '',
    dayIds,
  };
}

function buildHistoryDayMap(historyDays = []) {
  return new Map(
    (Array.isArray(historyDays) ? historyDays : [])
      .map((day) => normalizeDaySummary(day))
      .filter((day) => day?.dayId)
      .map((day) => [String(day.dayId), day])
  );
}

function getFirstLoggedDayId(days = []) {
  return (Array.isArray(days) ? days : [])
    .map((day) => buildEngineRangeDaySummary(day?.dayId || day?.date, day))
    .filter((day) => day.isLogged && day.dayId)
    .map((day) => day.dayId)
    .sort()[0] || '';
}

function trimDayIdsToFirstLoggedDay(dayIds = [], firstLoggedDayId = '') {
  if (!firstLoggedDayId) {
    return dayIds;
  }

  return dayIds.filter((dayId) => dayId >= firstLoggedDayId);
}

function formatRangeBoundary(dayId = '') {
  const date = new Date(`${dayId}T00:00:00`);

  if (!dayId || Number.isNaN(date.getTime())) {
    return '';
  }

  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function buildRangeLabel(startDate = '', endDate = '') {
  if (!startDate || !endDate) {
    return '';
  }

  if (startDate === endDate) {
    return formatRangeBoundary(startDate);
  }

  return `${formatRangeBoundary(startDate)}–${formatRangeBoundary(endDate)}`;
}

function getRangeConfidence(coveragePercent = 0, loggedDayCount = 0) {
  if (!loggedDayCount) return 'none';
  if (loggedDayCount < 3 || coveragePercent < 40) return 'low';
  if (loggedDayCount < 7 || coveragePercent < 70) return 'medium';
  return 'high';
}

export function buildEngineRangeDaySummary(dayId, summary = null) {
  const normalizedDayId = String(dayId || summary?.dayId || summary?.date || '').trim();
  const normalizedTotals = normalizeDayTotals(summary?.totals || {});
  const entryCount = Math.max(Math.round(toSafeNumber(summary?.entryCount, 0)), 0);

  return {
    ...(summary && typeof summary === 'object' ? summary : {}),
    id: summary?.id || normalizedDayId,
    dayId: normalizedDayId,
    entryCount,
    isLogged: entryCount > 0,
    totals: normalizedTotals,
    contextSnapshot: normalizeDailyContextSnapshot(summary?.contextSnapshot || null),
  };
}

export function buildEngineRangeDays(dayIds = [], historyDayMap = new Map()) {
  return (Array.isArray(dayIds) ? dayIds : []).map((dayId) =>
    buildEngineRangeDaySummary(dayId, historyDayMap.get(dayId))
  );
}

export function buildEngineRangeContext({
  historyDays = [],
  dailyLogs = null,
  range = null,
  dateRange = null,
  todayKey = '',
  trimToFirstLoggedDay = true,
} = {}) {
  const sourceDays = Array.isArray(dailyLogs) ? dailyLogs : historyDays;
  const historyDayMap = buildHistoryDayMap(sourceDays);
  const normalizedSourceDays = Array.from(historyDayMap.values());
  const requestedRange = range || dateRange || null;
  const hasRange = Boolean(requestedRange?.startDate && requestedRange?.endDate);
  const requested = hasRange
    ? normalizeEngineDateRange(requestedRange, todayKey)
    : {
        startDate: normalizedSourceDays[0]?.dayId || '',
        endDate: normalizedSourceDays[normalizedSourceDays.length - 1]?.dayId || '',
        dayIds: normalizedSourceDays.map((day) => day.dayId),
      };
  const firstLoggedDayId = getFirstLoggedDayId(normalizedSourceDays);
  const dayIds = hasRange && trimToFirstLoggedDay
    ? trimDayIdsToFirstLoggedDay(requested.dayIds, firstLoggedDayId)
    : requested.dayIds;
  const days = buildEngineRangeDays(dayIds, historyDayMap);
  const loggedDays = getLoggedEngineDays(days);
  const totalDays = days.length;
  const loggedDayCount = loggedDays.length;
  const skippedDays = Math.max(totalDays - loggedDayCount, 0);
  const coveragePercent = totalDays ? Math.round((loggedDayCount / totalDays) * 100) : 0;
  const contextCoverage = getEngineDailyContextCoverage(days);

  return {
    startDate: dayIds[0] || requested.startDate || '',
    endDate: dayIds[dayIds.length - 1] || requested.endDate || '',
    requestedStartDate: requested.startDate || '',
    requestedEndDate: requested.endDate || '',
    totalDays,
    loggedDays: loggedDayCount,
    loggedDayCount,
    skippedDays,
    coverage: coveragePercent,
    coveragePercent,
    confidence: getRangeConfidence(coveragePercent, loggedDayCount),
    rangeLabel: buildRangeLabel(dayIds[0] || requested.startDate, dayIds[dayIds.length - 1] || requested.endDate),
    dayIds,
    days,
    loggedDaySummaries: loggedDays,
    firstLoggedDayId,
    isTrimmedToFirstLoggedDay: Boolean(hasRange && trimToFirstLoggedDay && firstLoggedDayId && requested.dayIds[0] < firstLoggedDayId),
    hasRange,
    targetSnapshotCoveragePercent: contextCoverage.targetSnapshotCoveragePercent,
    physiologySnapshotCoveragePercent: contextCoverage.physiologySnapshotCoveragePercent,
  };
}

export function getLoggedEngineDays(days = []) {
  return (Array.isArray(days) ? days : [])
    .map((day) => buildEngineRangeDaySummary(day?.dayId || day?.date, day))
    .filter((day) => Boolean(day?.isLogged));
}

export function resolveEngineDayContext(
  day = null,
  {
    activeTarget = null,
    fallbackTdee = 0,
  } = {}
) {
  const normalizedDay = buildEngineRangeDaySummary(day?.dayId || day?.date || '', day);
  const contextSnapshot = normalizeDailyContextSnapshot(normalizedDay.contextSnapshot || null);
  const snapshotTarget = normalizeEngineContextTarget(contextSnapshot?.targetSnapshot || null);
  const fallbackTarget = normalizeEngineContextTarget(activeTarget);
  const target = snapshotTarget || fallbackTarget;
  const snapshotPhysiology = normalizeEngineContextPhysiology(contextSnapshot?.physiologySnapshot || null);
  const fallbackPhysiology = normalizeEngineContextPhysiology({ tdee: fallbackTdee });
  const physiology = snapshotPhysiology || fallbackPhysiology;

  return {
    dayId: normalizedDay.dayId,
    isLogged: normalizedDay.isLogged,
    totals: normalizedDay.totals,
    target,
    tdee: toWholeNumber(physiology?.tdee),
    physiology,
    hasTargetSnapshot: Boolean(snapshotTarget),
    hasPhysiologySnapshot: Boolean(snapshotPhysiology),
  };
}

export function resolveEngineDayTarget(day = null, activeTarget = null) {
  return resolveEngineDayContext(day, { activeTarget }).target;
}

export function resolveEngineDayTdee(day = null, fallbackTdee = 0) {
  return resolveEngineDayContext(day, { fallbackTdee }).tdee;
}

export function getAverageEngineDayTargetValue(days = [], activeTarget = null, key = '') {
  const loggedDays = getLoggedEngineDays(days);

  if (!loggedDays.length || !key) {
    return toWholeNumber(activeTarget?.[key]);
  }

  const targetValues = loggedDays
    .map((day) => toWholeNumber(resolveEngineDayTarget(day, activeTarget)?.[key]))
    .filter((value) => value > 0);

  if (!targetValues.length) {
    return toWholeNumber(activeTarget?.[key]);
  }

  return Math.round(targetValues.reduce((sum, value) => sum + value, 0) / targetValues.length);
}

export function getEngineDayTargetSeriesValue(day = null, activeTarget = null, key = '') {
  if (!key) {
    return null;
  }

  const value = toWholeNumber(resolveEngineDayTarget(day, activeTarget)?.[key]);
  return value > 0 ? value : null;
}

export function getEngineDailyContextCoverage(days = []) {
  const normalizedDays = (Array.isArray(days) ? days : []).map((day) =>
    buildEngineRangeDaySummary(day?.dayId || day?.date, day)
  );
  const loggedDays = getLoggedEngineDays(normalizedDays);
  const targetSnapshotDayCount = loggedDays.filter((day) =>
    Boolean(resolveEngineDayContext(day).hasTargetSnapshot)
  ).length;
  const physiologySnapshotDayCount = loggedDays.filter((day) =>
    Boolean(resolveEngineDayContext(day).hasPhysiologySnapshot)
  ).length;

  return {
    loggedDayCount: loggedDays.length,
    targetSnapshotDayCount,
    physiologySnapshotDayCount,
    targetSnapshotCoveragePercent: loggedDays.length
      ? Math.round((targetSnapshotDayCount / loggedDays.length) * 100)
      : 0,
    physiologySnapshotCoveragePercent: loggedDays.length
      ? Math.round((physiologySnapshotDayCount / loggedDays.length) * 100)
      : 0,
  };
}
