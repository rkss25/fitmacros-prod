import { sortDaySummaries } from '../../domain/dailyLogs';
import { getTodayKey } from '../utils/date';
import {
  normalizeDailyLogEntryForRead,
  normalizeDailyLogSummaryForRead,
} from './schemaCompatibility';
import { auth, appRuntimeConfig } from './client';

const HISTORY_PAGE_SIZE_DEFAULT = 30;
const HISTORY_PAGE_SIZE_MAX = 120;

function normalizeHistoryPageSize(pageSize) {
  const parsedValue = Number(pageSize);

  if (!Number.isFinite(parsedValue) || parsedValue <= 0) {
    return HISTORY_PAGE_SIZE_DEFAULT;
  }

  return Math.min(Math.round(parsedValue), HISTORY_PAGE_SIZE_MAX);
}

function getFunctionsHttpUrl(functionName) {
  const { firebase } = appRuntimeConfig;
  const region = firebase.functionsRegion || 'us-central1';
  const projectId = firebase.config.projectId;

  if (firebase.useEmulators) {
    return `http://${firebase.emulatorHost}:${firebase.functionsEmulatorPort}/${projectId}/${region}/${functionName}`;
  }

  return `https://${region}-${projectId}.cloudfunctions.net/${functionName}`;
}

async function postDailyLogRequest(functionName, body = {}) {
  const user = auth.currentUser;

  if (!user || typeof user.getIdToken !== 'function') {
    const error = new Error('Sign in to continue.');
    error.code = 'daily_log_auth_required';
    throw error;
  }

  const response = await fetch(getFunctionsHttpUrl(functionName), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${await user.getIdToken()}`,
    },
    body: JSON.stringify(body || {}),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok || payload?.ok === false) {
    const error = new Error(payload?.error || 'Unable to update daily logs right now.');
    error.code = payload?.code || 'daily_log_request_failed';
    error.status = response.status;
    throw error;
  }

  return payload;
}

function assertUid(uid, action = 'Daily log') {
  if (!uid) {
    throw new Error(`${action} requires a signed-in user.`);
  }
}

export async function getDaySummary(uid, dayId = getTodayKey()) {
  assertUid(uid, 'Daily log read');
  const payload = await postDailyLogRequest('getDailyLogDaySummary', { dayId });
  return normalizeDailyLogSummaryForRead(payload?.summary) || null;
}

export async function listDayEntries(uid, dayId = getTodayKey()) {
  assertUid(uid, 'Daily log entry read');
  const payload = await postDailyLogRequest('listDailyLogDayEntries', { dayId });
  return Array.isArray(payload?.entries)
    ? payload.entries.map((entry) => normalizeDailyLogEntryForRead(entry)).filter(Boolean)
    : [];
}

export async function listDailySummariesPage(uid, options = {}) {
  assertUid(uid, 'Daily history read');
  const pageSize = normalizeHistoryPageSize(options.pageSize);
  const payload = await postDailyLogRequest('listDailyLogSummariesPage', {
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

export async function logEntryFromTemplate(uid, template, servings = 1, dayId = getTodayKey(), options = {}) {
  assertUid(uid, 'Template log');
  const payload = await postDailyLogRequest('logDailyEntryFromTemplate', {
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

export async function logCustomDayEntry(uid, entryInput, dayId = getTodayKey(), options = {}) {
  assertUid(uid, 'Custom log');
  const payload = await postDailyLogRequest('logCustomDailyEntry', {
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

export async function upsertDayAdjustment(uid, targetTotals, dayId = getTodayKey(), options = {}) {
  assertUid(uid, 'Daily adjustment');
  const payload = await postDailyLogRequest('upsertDailyAdjustment', {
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

export async function deleteDayEntry(uid, entry, dayId = getTodayKey()) {
  assertUid(uid, 'Daily log delete');
  const payload = await postDailyLogRequest('deleteDailyEntry', {
    entry,
    dayId,
  });

  return {
    entryId: String(payload?.entryId || entry?.id || '').trim(),
    summary: normalizeDailyLogSummaryForRead(payload?.summary),
  };
}

export const dailyLogRepoInternals = {
  getFunctionsHttpUrl,
  normalizeHistoryPageSize,
  postDailyLogRequest,
};
