import { describe, expect, it, vi } from 'vitest';
import { createDailyLogReadActions } from './dailyLogStore.readActions';

function createHarness(overrides = {}) {
  let state = {
    selectedDayId: '2026-06-04',
    daySummary: { dayId: '2026-06-04', totals: { kcal: 100 }, entryCount: 1 },
    todaySummary: { dayId: '2026-06-04', totals: { kcal: 100 }, entryCount: 1 },
    summaryLoading: false,
    todaySummaryLoading: false,
    daySummaryLastFetchedAtByDay: {},
    dayEntries: [{ id: 'entry-selected', dayId: '2026-06-04' }],
    todayEntries: [{ id: 'entry-today', dayId: '2026-06-04' }],
    entriesLoading: false,
    todayEntriesLoading: false,
    dayEntriesLastFetchedAtByDay: {},
    historyDays: [{ dayId: '2026-06-03', entryCount: 1 }],
    coachingHistoryDays: [],
    coachingHistoryRange: null,
    coachingHistoryRequestKey: '',
    coachingHistoryUserId: '',
    coachingHistoryLoading: false,
    coachingHistoryLoaded: false,
    coachingHistoryError: '',
    coachingHistoryLastFetchedAt: 0,
    historyLoading: false,
    historyLoadingMore: false,
    historyError: '',
    historyRequestKey: 'user_123::30::*::*',
    historyLastFetchedAt: 123,
    historyHasMore: false,
    historyNextCursor: null,
    historyPageSize: 30,
    historyDaysByRequestKey: {
      'user_123::30::*::*': [{ dayId: '2026-06-03', entryCount: 1 }],
    },
    historyLastFetchedAtByRequestKey: {
      'user_123::30::*::*': 123,
    },
    historyHasMoreByRequestKey: {
      'user_123::30::*::*': false,
    },
    historyNextCursorByRequestKey: {
      'user_123::30::*::*': null,
    },
    historyPageSizeByRequestKey: {
      'user_123::30::*::*': 30,
    },
    historyEntriesByDay: {
      '2026-06-03': [{ id: 'history-entry', dayId: '2026-06-03' }],
    },
    historyEntriesLoadingByDay: {},
    historyEntriesLastFetchedAtByDay: {},
    todayError: '',
    ...overrides.state,
  };

  const set = (updater) => {
    const patch = typeof updater === 'function' ? updater(state) : updater;
    state = { ...state, ...patch };
  };
  const get = () => state;

  const deps = {
    getDaySummary: vi.fn(),
    listDayEntries: vi.fn(),
    listDailySummariesPage: vi.fn(),
    getTodayKey: () => '2026-06-04',
    buildBrainCoachingWindow: () => ({
      startDate: '2026-05-06',
      endDate: '2026-06-04',
      days: 30,
      source: 'canonical_brain_coaching_window',
    }),
    computeEnginePhysiology: vi.fn(() => ({ bmr: 1600, tdee: 2200 })),
    getEngineLoggingStreak: vi.fn(),
    buildDailyContextSnapshot: vi.fn(() => ({})),
    normalizeDayEntry: (entry) => entry,
    normalizeDaySummary: (summary) => summary,
    sortDaySummaries: (days) => days,
    getUserFacingNetworkMessage: vi.fn((_error, fallback) => fallback),
    reportError: vi.fn(),
    trackEvent: vi.fn(),
    analyticsEvents: {
      historyLoaded: 'history_loaded',
      historyLoadFailed: 'history_load_failed',
    },
    safeSetStoreState: (setFn, updater) => setFn(updater),
    getHistoryCacheRequestKey: (uid, limit, options = {}) => (
      `${uid}::${limit ?? 'all'}::${options.startDayKey || '*'}::${options.endDayKey || '*'}`
    ),
    getHistoryLimitFromRequestKey: vi.fn(() => 30),
    historyRequestIncludesDay: vi.fn(() => true),
    parseHistoryCacheRequestKey: vi.fn((requestKey) => {
      const [uid, limit, startDayKey = '*', endDayKey = '*'] = requestKey.split('::');
      return {
        uid,
        limit: Number(limit),
        startDayKey: startDayKey === '*' ? '' : startDayKey,
        endDayKey: endDayKey === '*' ? '' : endDayKey,
      };
    }),
    isFresh: vi.fn(() => false),
    mergePaginatedHistoryDays: (currentDays, nextDays) => [...currentDays, ...nextDays],
    now: vi.fn(() => 999),
    readCachedHistoryDays: (currentState, requestKey) => currentState.historyDaysByRequestKey[requestKey] || [],
    readCachedSummary: (currentState, dayId) => (
      currentState.todaySummary?.dayId === dayId ? currentState.todaySummary : currentState.daySummary
    ),
    shouldSyncSelectedDay: (selectedDayId, dayId) => selectedDayId === dayId,
    touchHistoryCacheTimestamps: (timestamps) => timestamps,
    upsertHistorySummary: (days, summary) => [summary, ...days.filter((day) => day.dayId !== summary.dayId)],
    upsertHistorySummaryInCaches: (caches) => caches,
    writeHistoryDaysToCache: (caches, requestKey, days) => ({ ...caches, [requestKey]: days }),
    HISTORY_PAGE_SIZE_DEFAULT: 30,
    useProfileStore: { getState: () => ({ profile: {} }) },
    ...overrides.deps,
  };

  const actions = createDailyLogReadActions({ set, get, deps });
  state = { ...state, ...actions };

  return { get, deps, actions };
}

describe('dailyLogStore passive read UX', () => {
  it('keeps Today in a normal cached state when day summary reads fail', async () => {
    const { get, deps, actions } = createHarness();
    deps.getDaySummary.mockRejectedValue(new Error('Missing or insufficient permissions.'));

    const result = await actions.loadDaySummary('user_123', '2026-06-04', { force: true });

    expect(result).toEqual({ dayId: '2026-06-04', totals: { kcal: 100 }, entryCount: 1 });
    expect(get().todaySummaryLoading).toBe(false);
    expect(get().summaryLoading).toBe(false);
    expect(get().todayError).toBe('');
    expect(deps.getUserFacingNetworkMessage).not.toHaveBeenCalled();
    expect(deps.reportError).toHaveBeenCalledWith(
      expect.any(Error),
      expect.objectContaining({ area: 'daily_log', action: 'load_day_summary' })
    );
  });

  it('keeps cached day entries and avoids noisy Today copy when entry reads fail', async () => {
    const { get, deps, actions } = createHarness();
    deps.listDayEntries.mockRejectedValue(new Error('network unavailable'));

    const result = await actions.loadDayEntries('user_123', '2026-06-04', { force: true });

    expect(result).toEqual([{ id: 'entry-today', dayId: '2026-06-04' }]);
    expect(get().todayEntriesLoading).toBe(false);
    expect(get().entriesLoading).toBe(false);
    expect(get().todayError).toBe('');
    expect(deps.getUserFacingNetworkMessage).not.toHaveBeenCalled();
  });

  it('returns cached history days and does not set inline history errors when history reads fail', async () => {
    const { get, deps, actions } = createHarness();
    deps.listDailySummariesPage.mockRejectedValue(new Error('Missing or insufficient permissions.'));

    const result = await actions.loadHistoryDays('user_123', 30, { force: true });

    expect(result).toEqual([{ dayId: '2026-06-03', entryCount: 1 }]);
    expect(get().historyLoading).toBe(false);
    expect(get().historyLoadingMore).toBe(false);
    expect(get().historyError).toBe('');
    expect(deps.getUserFacingNetworkMessage).not.toHaveBeenCalled();
  });

  it('loads the canonical coaching range without replacing a screen-selected history range', async () => {
    const { get, deps, actions } = createHarness();
    deps.listDailySummariesPage.mockResolvedValue({
      days: [{ dayId: '2026-06-04', entryCount: 2 }],
      hasMore: false,
      nextCursor: null,
      pageSize: 30,
    });

    const result = await actions.loadCoachingHistoryDays('user_123', {
      todayKey: '2026-06-04',
      force: true,
    });

    expect(result).toEqual([{ dayId: '2026-06-04', entryCount: 2 }]);
    expect(get().coachingHistoryDays).toEqual(result);
    expect(get().coachingHistoryRange).toEqual(expect.objectContaining({
      startDate: '2026-05-06',
      endDate: '2026-06-04',
    }));
    expect(get().historyDays).toEqual([{ dayId: '2026-06-03', entryCount: 1 }]);
    expect(deps.listDailySummariesPage).toHaveBeenCalledWith('user_123', {
      pageSize: 30,
      startDayKey: '2026-05-06',
      endDayKey: '2026-06-04',
    });
  });

  it('does not mark a new account coaching window ready when the canonical read fails', async () => {
    const { get, deps, actions } = createHarness();
    deps.listDailySummariesPage.mockRejectedValue(new Error('network unavailable'));

    const result = await actions.loadCoachingHistoryDays('new_user', {
      todayKey: '2026-06-04',
      force: true,
    });

    expect(result).toEqual([]);
    expect(get().coachingHistoryUserId).toBe('new_user');
    expect(get().coachingHistoryLoaded).toBe(false);
    expect(get().coachingHistoryDays).toEqual([]);
  });

  it('keeps selected-day history entries and avoids selected-day error copy when entry reads fail', async () => {
    const { get, deps, actions } = createHarness();
    deps.listDayEntries.mockRejectedValue(new Error('Missing or insufficient permissions.'));

    const result = await actions.loadHistoryEntries('user_123', '2026-06-03', { force: true });

    expect(result).toEqual([{ id: 'history-entry', dayId: '2026-06-03' }]);
    expect(get().historyEntriesLoadingByDay['2026-06-03']).toBe(false);
    expect(get().historyError).toBe('');
    expect(deps.getUserFacingNetworkMessage).not.toHaveBeenCalled();
  });
});
