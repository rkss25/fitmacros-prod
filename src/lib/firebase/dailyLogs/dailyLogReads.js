import {
  collection,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  startAfter,
  where,
} from 'firebase/firestore/lite';

import { sortDaySummaries } from '../../../domain/dailyLogs';
import { runResilientRead } from '../../network/resilientReads';
import { criticalReadPolicies } from '../../network/readPolicy';
import {
  createPerformanceTimer,
  trackPerformanceEvent,
} from '../../observability/performanceMetrics';
import { getTodayKey } from '../../utils/date';
import {
  normalizeDailyLogEntryForRead,
  normalizeDailyLogSummaryForRead,
} from '../schemaCompatibility';
import { db } from '../client';
import {
  HISTORY_PAGE_SIZE_DEFAULT,
  getDayRef,
  getEntriesCollectionRef,
  normalizeHistoryPageSize,
} from './dailyLogShared';

export async function getDaySummary(uid, dayId = getTodayKey()) {
  return runResilientRead({
    operationName: 'get_day_summary',
    dedupeKeyParts: [uid, dayId],
    fallbackMessage: 'Unable to load the day summary.',
    ...criticalReadPolicies.getDaySummary,
    action: async () => {
      const ref = getDayRef(uid, dayId);
      const snap = await getDoc(ref);

      if (!snap.exists()) {
        return null;
      }

      return normalizeDailyLogSummaryForRead({
        id: snap.id,
        ...snap.data(),
      });
    },
  });
}

export async function listDayEntries(uid, dayId = getTodayKey()) {
  return runResilientRead({
    operationName: 'list_day_entries',
    dedupeKeyParts: [uid, dayId],
    fallbackMessage: 'Unable to load day entries.',
    ...criticalReadPolicies.listDayEntries,
    action: async () => {
      const ref = getEntriesCollectionRef(uid, dayId);
      const q = query(ref, orderBy('loggedAt', 'desc'));
      const snap = await getDocs(q);

      return snap.docs
        .map((d) =>
          normalizeDailyLogEntryForRead({
            id: d.id,
            ...d.data(),
          })
        )
        .filter(Boolean);
    },
  });
}

export async function listDailySummariesPage(uid, options = {}) {
  const pageSize = normalizeHistoryPageSize(options.pageSize);
  const cursor = String(options.cursor || '').trim() || null;
  const startDayKey = String(options.startDayKey || '').trim() || null;
  const endDayKey = String(options.endDayKey || '').trim() || null;

  return runResilientRead({
    operationName: 'list_daily_summaries_page',
    dedupeKeyParts: [uid, pageSize, cursor, startDayKey, endDayKey],
    fallbackMessage: 'Unable to load history.',
    allowFallbackOnNetworkError: true,
    fallbackValue: {
      days: [],
      nextCursor: null,
      hasMore: false,
      pageSize,
    },
    action: async () => {
      const ref = collection(db, 'users', uid, 'daily_logs');
      const queryParts = [ref, orderBy('dayId', 'desc')];

      // When an explicit date range is supplied (e.g. for the dashboard
      // 7-day trend cards), filter by that range using the user's local
      // day keys. This avoids timezone drift where a plain limit(N) would
      // return the N most-recently-logged docs, which may not align with
      // the chart's local-time window.
      if (startDayKey) {
        queryParts.push(where('dayId', '>=', startDayKey));
      }
      if (endDayKey) {
        queryParts.push(where('dayId', '<=', endDayKey));
      }

      if (cursor) {
        queryParts.push(startAfter(cursor));
      }

      queryParts.push(limit(pageSize + 1));

      const snap = await getDocs(query(...queryParts));
      const normalizedDays = snap.docs
        .map((d) =>
          normalizeDailyLogSummaryForRead({
            id: d.id,
            ...d.data(),
          })
        )
        .filter(Boolean);

      const hasMore = normalizedDays.length > pageSize;
      const pageDays = hasMore
        ? normalizedDays.slice(0, pageSize)
        : normalizedDays;
      const nextCursor = hasMore
        ? String(pageDays[pageDays.length - 1]?.dayId || '').trim() || null
        : null;

      return {
        days: sortDaySummaries(pageDays),
        nextCursor,
        hasMore,
        pageSize,
      };
    },
  });
}

export async function listDailySummaries(uid, limitDays) {
  if (limitDays == null) {
    let mergedDays = [];
    let cursor = null;
    let hasMore = true;

    while (hasMore) {
      const page = await listDailySummariesPage(uid, {
        pageSize: HISTORY_PAGE_SIZE_DEFAULT,
        cursor,
      });

      mergedDays = sortDaySummaries([...mergedDays, ...page.days]);
      cursor = page.nextCursor;
      hasMore = page.hasMore && Boolean(page.nextCursor);
    }

    return mergedDays;
  }

  const page = await listDailySummariesPage(uid, {
    pageSize: limitDays,
  });

  return page.days;
}

export async function hasLoggedAtLeastNFoodEntries(uid, minimumEntries = 5) {
  const safeMinimumEntries = Math.max(1, Math.round(Number(minimumEntries || 0)));

  if (!uid || safeMinimumEntries <= 0) {
    return false;
  }

  let cursor = null;
  let hasMore = true;
  let totalEntries = 0;

  while (hasMore) {
    const page = await listDailySummariesPage(uid, {
      pageSize: HISTORY_PAGE_SIZE_DEFAULT,
      cursor,
    });

    totalEntries += page.days.reduce(
      (sum, day) => sum + Math.max(0, Number(day?.entryCount || 0)),
      0
    );

    if (totalEntries >= safeMinimumEntries) {
      return true;
    }

    cursor = page.nextCursor;
    hasMore = Boolean(page.hasMore && page.nextCursor);
  }

  return false;
}
