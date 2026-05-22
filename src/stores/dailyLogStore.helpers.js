import { getTodayKey } from '../lib/utils/date';
import { normalizeDaySummary, sortDaySummaries } from '../domain/dailyLogs';

export const QUERY_CACHE_TTL_MS = 45 * 1000;
export const HISTORY_PAGE_SIZE_DEFAULT = 30;

export function now() {
  return Date.now();
}

export function isFresh(timestamp) {
  return (
    Number(timestamp || 0) > 0 &&
    now() - Number(timestamp || 0) < QUERY_CACHE_TTL_MS
  );
}

export function upsertHistorySummary(historyDays, summary) {
  const normalizedSummary = normalizeDaySummary(summary);

  if (!normalizedSummary?.dayId) {
    return historyDays;
  }

  const withoutCurrent = historyDays.filter(
    (item) => item.dayId !== normalizedSummary.dayId
  );

  return sortDaySummaries([normalizedSummary, ...withoutCurrent]);
}

export function removeHistorySummary(historyDays, dayId) {
  return historyDays.filter((item) => item.dayId !== dayId);
}

export function shouldSyncSelectedDay(selectedDayId, dayId) {
  return selectedDayId === dayId;
}

export function readCachedSummary(state, dayId) {
  if (dayId === getTodayKey() && state.todaySummary) {
    return state.todaySummary;
  }

  if (state.daySummary?.dayId === dayId) {
    return state.daySummary;
  }

  return state.historyDays.find((item) => item.dayId === dayId) || null;
}

export function getHistoryCacheRequestKey(uid, limit = 30) {
  const limitKey = limit == null ? 'all' : String(limit);
  return `${uid}::${limitKey}`;
}

export function getHistoryLimitFromRequestKey(requestKey) {
  const limitKey = String(requestKey || '')
    .split('::')
    .slice(-1)[0]
    .trim();

  if (limitKey === 'all') {
    return null;
  }

  const numericLimit = Number(limitKey);

  if (!Number.isFinite(numericLimit) || numericLimit <= 0) {
    return HISTORY_PAGE_SIZE_DEFAULT;
  }

  return numericLimit;
}

export function readCachedHistoryDays(state, requestKey) {
  return Array.isArray(state.historyDaysByRequestKey?.[requestKey])
    ? state.historyDaysByRequestKey[requestKey]
    : [];
}

export function mergePaginatedHistoryDays(
  existingHistoryDays,
  nextHistoryDays
) {
  const mergedByDayId = new Map();

  for (const day of [
    ...(existingHistoryDays || []),
    ...(nextHistoryDays || []),
  ]) {
    if (!day?.dayId) {
      continue;
    }

    mergedByDayId.set(day.dayId, day);
  }

  return sortDaySummaries([...mergedByDayId.values()]);
}

function applyHistoryLimit(historyDays, requestKey) {
  const sortedHistoryDays = sortDaySummaries(historyDays || []);
  const limit = getHistoryLimitFromRequestKey(requestKey);

  if (limit == null) {
    return sortedHistoryDays;
  }

  return sortedHistoryDays.slice(0, limit);
}

export function writeHistoryDaysToCache(
  historyDaysByRequestKey,
  requestKey,
  historyDays
) {
  return {
    ...(historyDaysByRequestKey || {}),
    [requestKey]: applyHistoryLimit(historyDays, requestKey),
  };
}

export function upsertHistorySummaryInCaches(historyDaysByRequestKey, summary) {
  const normalizedSummary = normalizeDaySummary(summary);

  if (!normalizedSummary?.dayId) {
    return historyDaysByRequestKey || {};
  }

  return Object.fromEntries(
    Object.entries(historyDaysByRequestKey || {}).map(([requestKey, days]) => [
      requestKey,
      applyHistoryLimit(
        upsertHistorySummary(days || [], normalizedSummary),
        requestKey
      ),
    ])
  );
}

export function removeHistorySummaryFromCaches(historyDaysByRequestKey, dayId) {
  return Object.fromEntries(
    Object.entries(historyDaysByRequestKey || {}).map(([requestKey, days]) => [
      requestKey,
      applyHistoryLimit(removeHistorySummary(days || [], dayId), requestKey),
    ])
  );
}

export function touchHistoryCacheTimestamps(
  historyLastFetchedAtByRequestKey,
  fetchedAt
) {
  return Object.fromEntries(
    Object.keys(historyLastFetchedAtByRequestKey || {}).map((requestKey) => [
      requestKey,
      fetchedAt,
    ])
  );
}

// FILE: /src/stores/dailyLogStore.helpers.js
