import { sortDaySummaries } from '../../domain/dailyLogs';
import { getTodayKey } from '../utils/date';
import {
  normalizeDailyLogEntryForRead,
  normalizeDailyLogSummaryForRead,
} from './schemaCompatibility';
import { postNativeAuthenticatedFunction } from './nativeHttp.native';

const HISTORY_PAGE_SIZE_DEFAULT = 30;
const HISTORY_PAGE_SIZE_MAX = 120;

function normalizeHistoryPageSize(pageSize: unknown) {
  const parsedValue = Number(pageSize);
  if (!Number.isFinite(parsedValue) || parsedValue <= 0) return HISTORY_PAGE_SIZE_DEFAULT;
  return Math.min(Math.round(parsedValue), HISTORY_PAGE_SIZE_MAX);
}

function assertUid(uid: string, action = 'Daily log') {
  if (!uid) throw new Error(`${action} requires a signed-in user.`);
}

export async function getDaySummary(uid: string, dayId = getTodayKey()) {
  assertUid(uid, 'Daily log read');
  const payload = await postNativeAuthenticatedFunction('getDailyLogDaySummary', { dayId });
  return normalizeDailyLogSummaryForRead(payload?.summary) || null;
}

export async function listDayEntries(uid: string, dayId = getTodayKey()) {
  assertUid(uid, 'Daily log entry read');
  const payload = await postNativeAuthenticatedFunction('listDailyLogDayEntries', { dayId });
  return Array.isArray(payload?.entries)
    ? payload.entries.map((entry) => normalizeDailyLogEntryForRead(entry)).filter(Boolean)
    : [];
}

export async function listDailySummariesPage(uid: string, options: Record<string, unknown> = {}) {
  assertUid(uid, 'Daily history read');
  const pageSize = normalizeHistoryPageSize(options.pageSize);
  const payload = await postNativeAuthenticatedFunction('listDailyLogSummariesPage', {
    pageSize,
    cursor: options.cursor || null,
    startDayKey: options.startDayKey || null,
    endDayKey: options.endDayKey || null,
  });
  const days = Array.isArray(payload?.days)
    ? payload.days.map((day) => normalizeDailyLogSummaryForRead(day)).filter(Boolean)
    : [];

  return {
    days: sortDaySummaries(days),
    nextCursor: String(payload?.nextCursor || '').trim() || null,
    hasMore: Boolean(payload?.hasMore),
    pageSize,
    limited: Boolean(payload?.limited),
    freeWindowStartDayKey: String(payload?.freeWindowStartDayKey || '').trim(),
  };
}

export async function listDailySummaries(uid: string, limitDays?: number) {
  if (limitDays == null) {
    let mergedDays: unknown[] = [];
    let cursor: string | null = null;
    let hasMore = true;
    while (hasMore) {
      const page = await listDailySummariesPage(uid, { pageSize: HISTORY_PAGE_SIZE_DEFAULT, cursor });
      mergedDays = sortDaySummaries([...mergedDays, ...page.days]);
      cursor = page.nextCursor;
      hasMore = page.hasMore && Boolean(page.nextCursor);
    }
    return mergedDays;
  }

  const page = await listDailySummariesPage(uid, { pageSize: limitDays });
  return page.days;
}

export async function hasLoggedAtLeastNFoodEntries(uid: string, minimumEntries = 5) {
  const safeMinimumEntries = Math.max(1, Math.round(Number(minimumEntries || 0)));
  if (!uid) return false;

  let cursor: string | null = null;
  let hasMore = true;
  let totalEntries = 0;
  while (hasMore) {
    const page = await listDailySummariesPage(uid, { pageSize: HISTORY_PAGE_SIZE_DEFAULT, cursor });
    totalEntries += page.days.reduce(
      (sum: number, day: Record<string, unknown>) => sum + Math.max(0, Number(day?.entryCount || 0)),
      0,
    );
    if (totalEntries >= safeMinimumEntries) return true;
    cursor = page.nextCursor;
    hasMore = Boolean(page.hasMore && page.nextCursor);
  }
  return false;
}

export async function logEntryFromTemplate(
  uid: string,
  template: Record<string, unknown>,
  servings = 1,
  dayId = getTodayKey(),
  options: Record<string, unknown> = {},
) {
  assertUid(uid, 'Template log');
  const payload = await postNativeAuthenticatedFunction('logDailyEntryFromTemplate', {
    template,
    servings,
    dayId,
    source: options?.source || 'manual',
    clientActionId: options?.clientActionId || options?.idempotencyKey,
    contextSnapshot: options?.contextSnapshot || null,
  });
  return {
    entry: normalizeDailyLogEntryForRead(payload?.entry),
    summary: normalizeDailyLogSummaryForRead(payload?.summary),
    alreadyApplied: Boolean(payload?.alreadyApplied),
  };
}

export async function logCustomDayEntry(
  uid: string,
  entryInput: Record<string, unknown>,
  dayId = getTodayKey(),
  options: Record<string, unknown> = {},
) {
  assertUid(uid, 'Custom log');
  const payload = await postNativeAuthenticatedFunction('logCustomDailyEntry', {
    entryInput,
    dayId,
    source: options?.source || entryInput?.source || 'quick_log',
    clientActionId: options?.clientActionId || options?.idempotencyKey,
    contextSnapshot: options?.contextSnapshot || null,
  });
  return {
    entry: normalizeDailyLogEntryForRead(payload?.entry),
    summary: normalizeDailyLogSummaryForRead(payload?.summary),
    alreadyApplied: Boolean(payload?.alreadyApplied),
  };
}

export async function upsertDayAdjustment(
  uid: string,
  targetTotals: Record<string, unknown>,
  dayId = getTodayKey(),
  options: Record<string, unknown> = {},
) {
  assertUid(uid, 'Daily adjustment');
  const payload = await postNativeAuthenticatedFunction('upsertDailyAdjustment', {
    targetTotals,
    dayId,
    contextSnapshot: options?.contextSnapshot || null,
  });
  return {
    entry: normalizeDailyLogEntryForRead(payload?.entry),
    removedEntryId: String(payload?.removedEntryId || '').trim(),
    summary: normalizeDailyLogSummaryForRead(payload?.summary),
  };
}

export async function deleteDayEntry(uid: string, entry: Record<string, unknown>, dayId = getTodayKey()) {
  assertUid(uid, 'Daily log delete');
  const payload = await postNativeAuthenticatedFunction('deleteDailyEntry', { entry, dayId });
  return {
    entryId: String(payload?.entryId || entry?.id || '').trim(),
    summary: normalizeDailyLogSummaryForRead(payload?.summary),
  };
}
