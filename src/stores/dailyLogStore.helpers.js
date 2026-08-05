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
  if (dayId === getTodayKey() && state.todaySummary?.dayId === dayId) {
    return state.todaySummary;
  }

  if (state.daySummary?.dayId === dayId) {
    return state.daySummary;
  }

  return state.historyDays.find((item) => item.dayId === dayId) || null;
}

function normalizeRangeKey(value) {
  const normalized = String(value || '').trim();
  return normalized || '*';
}

export function getHistoryCacheRequestKey(uid, limit = 30, options = {}) {
  const limitKey = limit == null ? 'all' : String(limit);
  const startDayKey = normalizeRangeKey(options?.startDayKey);
  const endDayKey = normalizeRangeKey(options?.endDayKey);
  return `${uid}::${limitKey}::${startDayKey}::${endDayKey}`;
}

export function parseHistoryCacheRequestKey(requestKey) {
  const [uid = '', limitKey = '30', startDayKey = '*', endDayKey = '*'] =
    String(requestKey || '').split('::');

  const numericLimit = Number(limitKey);
  const limit = limitKey === 'all'
    ? null
    : Number.isFinite(numericLimit) && numericLimit > 0
      ? numericLimit
      : HISTORY_PAGE_SIZE_DEFAULT;

  return {
    uid: uid.trim(),
    limit,
    startDayKey: startDayKey === '*' ? '' : startDayKey.trim(),
    endDayKey: endDayKey === '*' ? '' : endDayKey.trim(),
  };
}

export function getHistoryLimitFromRequestKey(requestKey) {
  const { limit } = parseHistoryCacheRequestKey(requestKey);
  if (limit == null) {
    return null;
  }
  return limit;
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

export function historyRequestIncludesDay(requestKey, dayId) {
  const { startDayKey, endDayKey } = parseHistoryCacheRequestKey(requestKey);
  const normalizedDayId = String(dayId || '').trim();

  return Boolean(
    normalizedDayId
    && (!startDayKey || normalizedDayId >= startDayKey)
    && (!endDayKey || normalizedDayId <= endDayKey)
  );
}

export function upsertHistorySummaryInCaches(historyDaysByRequestKey, summary) {
  const normalizedSummary = normalizeDaySummary(summary);

  if (!normalizedSummary?.dayId) {
    return historyDaysByRequestKey || {};
  }

  return Object.fromEntries(
    Object.entries(historyDaysByRequestKey || {}).map(([requestKey, days]) => [
      requestKey,
      historyRequestIncludesDay(requestKey, normalizedSummary.dayId)
        ? applyHistoryLimit(
            upsertHistorySummary(days || [], normalizedSummary),
            requestKey
          )
        : days,
    ])
  );
}

export function removeHistorySummaryFromCaches(historyDaysByRequestKey, dayId) {
  return Object.fromEntries(
    Object.entries(historyDaysByRequestKey || {}).map(([requestKey, days]) => [
      requestKey,
      historyRequestIncludesDay(requestKey, dayId)
        ? applyHistoryLimit(removeHistorySummary(days || [], dayId), requestKey)
        : days,
    ])
  );
}


export function reconcileHistoryCacheTimestampsAfterRemoval(
  historyLastFetchedAtByRequestKey,
  historyDaysByRequestKey,
  historyHasMoreByRequestKey,
  fetchedAt,
  dayId = ''
) {
  return Object.fromEntries(
    Object.entries(historyLastFetchedAtByRequestKey || {}).map(([requestKey, timestamp]) => {
      if (dayId && !historyRequestIncludesDay(requestKey, dayId)) {
        return [requestKey, timestamp];
      }

      const limit = getHistoryLimitFromRequestKey(requestKey);
      const cachedDays = Array.isArray(historyDaysByRequestKey?.[requestKey])
        ? historyDaysByRequestKey[requestKey]
        : [];
      const hasMore = Boolean(historyHasMoreByRequestKey?.[requestKey]);
      const requiresRefetch = limit != null && cachedDays.length < limit && hasMore;

      return [requestKey, requiresRefetch ? 0 : fetchedAt];
    })
  );
}

export function touchHistoryCacheTimestamps(
  historyLastFetchedAtByRequestKey,
  fetchedAt,
  dayId = ''
) {
  return Object.fromEntries(
    Object.entries(historyLastFetchedAtByRequestKey || {}).map(([requestKey, timestamp]) => [
      requestKey,
      !dayId || historyRequestIncludesDay(requestKey, dayId)
        ? fetchedAt
        : timestamp,
    ])
  );
}

// FILE: /src/stores/dailyLogStore.helpers.js
