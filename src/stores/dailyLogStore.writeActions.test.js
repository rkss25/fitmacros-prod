import { describe, expect, it, vi } from 'vitest';
import { createDailyLogReadActions } from './dailyLogStore.readActions';
import {
  getHistoryCacheRequestKey,
  getHistoryLimitFromRequestKey,
  historyRequestIncludesDay,
  isFresh,
  mergePaginatedHistoryDays,
  parseHistoryCacheRequestKey,
  readCachedHistoryDays,
  readCachedSummary,
  reconcileHistoryCacheTimestampsAfterRemoval,
  removeHistorySummary,
  removeHistorySummaryFromCaches,
  shouldSyncSelectedDay,
  touchHistoryCacheTimestamps,
  upsertHistorySummary,
  upsertHistorySummaryInCaches,
  writeHistoryDaysToCache,
  HISTORY_PAGE_SIZE_DEFAULT,
} from './dailyLogStore.helpers';
import { sortDaySummaries } from '../domain/dailyLogs';
import { buildInitialDailyLogState } from './dailyLogStore.state';
import { createDailyLogWriteActions } from './dailyLogStore.writeActions';

function createHarness({ hasMore = true } = {}) {
  const selectedRequestKey = getHistoryCacheRequestKey('user_1', 3, {
    startDayKey: '2026-06-01',
    endDayKey: '2026-06-30',
  });
  const unrelatedRequestKey = getHistoryCacheRequestKey('user_1', 3, {
    startDayKey: '2026-07-01',
    endDayKey: '2026-07-31',
  });
  const selectedDays = [
    { dayId: '2026-06-30', entryCount: 2 },
    { dayId: '2026-06-29', entryCount: 1 },
    { dayId: '2026-06-28', entryCount: 1 },
  ];
  const unrelatedDays = [
    { dayId: '2026-07-03', entryCount: 1 },
    { dayId: '2026-07-02', entryCount: 1 },
    { dayId: '2026-07-01', entryCount: 1 },
  ];

  let state = {
    ...buildInitialDailyLogState(),
    selectedDayId: '2026-06-29',
    daySummary: selectedDays[1],
    dayEntries: [{ id: 'entry_1', dayId: '2026-06-29', kcal: 300 }],
    historyDays: selectedDays,
    historyRequestKey: selectedRequestKey,
    historyLastFetchedAt: 100,
    historyHasMore: hasMore,
    historyNextCursor: { dayId: '2026-06-28' },
    historyPageSize: 3,
    historyDaysByRequestKey: {
      [selectedRequestKey]: selectedDays,
      [unrelatedRequestKey]: unrelatedDays,
    },
    historyLastFetchedAtByRequestKey: {
      [selectedRequestKey]: 100,
      [unrelatedRequestKey]: 200,
    },
    historyHasMoreByRequestKey: {
      [selectedRequestKey]: hasMore,
      [unrelatedRequestKey]: false,
    },
    historyNextCursorByRequestKey: {
      [selectedRequestKey]: { dayId: '2026-06-28' },
      [unrelatedRequestKey]: null,
    },
    historyPageSizeByRequestKey: {
      [selectedRequestKey]: 3,
      [unrelatedRequestKey]: 3,
    },
    historyEntriesByDay: {
      '2026-06-29': [{ id: 'entry_1', dayId: '2026-06-29', kcal: 300 }],
    },
  };

  const set = (updater) => {
    const patch = typeof updater === 'function' ? updater(state) : updater;
    state = { ...state, ...patch };
  };
  const get = () => state;
  const listDailySummariesPage = vi.fn().mockResolvedValue({
    days: [
      { dayId: '2026-06-30', entryCount: 2 },
      { dayId: '2026-06-28', entryCount: 1 },
      { dayId: '2026-06-27', entryCount: 1 },
    ],
    hasMore: true,
    nextCursor: { dayId: '2026-06-27' },
    pageSize: 3,
  });
  const deleteDayEntry = vi.fn().mockResolvedValue({
    entryId: 'entry_1',
    summary: null,
  });

  const deps = {
    getDaySummary: vi.fn(),
    listDayEntries: vi.fn(),
    logEntryFromTemplate: vi.fn(),
    logCustomDayEntry: vi.fn(),
    deleteDayEntry,
    listDailySummariesPage,
    upsertDayAdjustment: vi.fn(),
    getTodayKey: () => '2026-07-31',
    buildBrainCoachingWindow: vi.fn(),
    computeEnginePhysiology: vi.fn(() => ({ bmr: 1600, tdee: 2200 })),
    getEngineLoggingStreak: vi.fn(() => 0),
    historyRequestIncludesDay,
    ENTRY_SOURCE_TYPES: {
      MANUAL: 'manual',
      QUICK_ADD: 'quick_add',
      ADJUSTMENT: 'adjustment',
    },
    buildDailyContextSnapshot: vi.fn(() => ({})),
    normalizeDayEntry: (entry) => entry,
    normalizeDaySummary: (summary) => summary,
    sortDaySummaries,
    getUserFacingNetworkMessage: vi.fn((_error, fallback) => fallback),
    reportError: vi.fn(),
    trackEvent: vi.fn(),
    analyticsEvents: {
      foodLogDeleted: 'food_log_deleted',
      foodLogDeleteFailed: 'food_log_delete_failed',
      historyLoaded: 'history_loaded',
      historyLoadFailed: 'history_load_failed',
    },
    safeSetStoreState: (setFn, updater) => setFn(updater),
    getHistoryCacheRequestKey,
    getHistoryLimitFromRequestKey,
    parseHistoryCacheRequestKey,
    isFresh,
    mergePaginatedHistoryDays,
    now: vi.fn(() => 999),
    readCachedHistoryDays,
    readCachedSummary,
    reconcileHistoryCacheTimestampsAfterRemoval,
    removeHistorySummary,
    removeHistorySummaryFromCaches,
    shouldSyncSelectedDay,
    touchHistoryCacheTimestamps,
    upsertHistorySummary,
    upsertHistorySummaryInCaches,
    writeHistoryDaysToCache,
    HISTORY_PAGE_SIZE_DEFAULT,
    buildInitialDailyLogState,
    useProfileStore: { getState: () => ({ profile: {} }) },
  };

  const readActions = createDailyLogReadActions({ set, get, deps });
  const writeActions = createDailyLogWriteActions({ set, get, deps });
  state = { ...state, ...readActions, ...writeActions };

  return {
    get,
    deps,
    selectedRequestKey,
    unrelatedRequestKey,
    writeActions,
    readActions,
  };
}

describe('dailyLogStore write cache reconciliation', () => {
  it('history_delete_paginated_range_refetches while unrelated ranges remain untouched', async () => {
    const {
      get,
      deps,
      selectedRequestKey,
      unrelatedRequestKey,
      writeActions,
      readActions,
    } = createHarness({ hasMore: true });

    await writeActions.removeDayEntry(
      'user_1',
      { id: 'entry_1', dayId: '2026-06-29', kcal: 300 },
      '2026-06-29'
    );

    expect(get().historyDaysByRequestKey[selectedRequestKey].map((day) => day.dayId)).toEqual([
      '2026-06-30',
      '2026-06-28',
    ]);
    expect(get().historyLastFetchedAtByRequestKey[selectedRequestKey]).toBe(0);
    expect(get().historyLastFetchedAt).toBe(0);
    expect(get().historyDaysByRequestKey[unrelatedRequestKey].map((day) => day.dayId)).toEqual([
      '2026-07-03',
      '2026-07-02',
      '2026-07-01',
    ]);
    expect(get().historyLastFetchedAtByRequestKey[unrelatedRequestKey]).toBe(200);

    const refreshed = await readActions.loadHistoryDays('user_1', 3, {
      startDayKey: '2026-06-01',
      endDayKey: '2026-06-30',
    });

    expect(deps.listDailySummariesPage).toHaveBeenCalledTimes(1);
    expect(refreshed.map((day) => day.dayId)).toEqual([
      '2026-06-30',
      '2026-06-28',
      '2026-06-27',
    ]);
    expect(get().historyLastFetchedAtByRequestKey[selectedRequestKey]).toBe(999);
  });

  it('keeps a complete final page fresh after deleting its final summary', async () => {
    const { get, selectedRequestKey, writeActions } = createHarness({ hasMore: false });

    await writeActions.removeDayEntry(
      'user_1',
      { id: 'entry_1', dayId: '2026-06-29', kcal: 300 },
      '2026-06-29'
    );

    expect(get().historyLastFetchedAtByRequestKey[selectedRequestKey]).toBe(999);
    expect(get().historyLastFetchedAt).toBe(999);
  });
});
