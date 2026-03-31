import { beforeEach, describe, expect, it, vi } from 'vitest';

const getDaySummaryMock = vi.fn();
const listDayEntriesMock = vi.fn();
const getTodayKeyMock = vi.fn(() => '2026-03-28');
const reportErrorMock = vi.fn();
const trackEventMock = vi.fn();
const getUserFacingNetworkMessageMock = vi.fn((_error, fallback) => fallback);

vi.mock('../lib/firebase/dailyLogRepo', () => ({
  getDaySummary: getDaySummaryMock,
  listDayEntries: listDayEntriesMock,
  logEntryFromTemplate: vi.fn(),
  logCustomDayEntry: vi.fn(),
  deleteDayEntry: vi.fn(),
  listDailySummaries: vi.fn(),
  listDailySummariesPage: vi.fn(),
  reconcileAutoLogEntries: vi.fn(),
  upsertDayAdjustment: vi.fn(),
}));

vi.mock('../lib/firebase/profileRepo', () => ({
  saveUserAutoLogState: vi.fn(),
  getUserProfile: vi.fn(),
  saveUserProfile: vi.fn(),
  setUserOnboardingCompleted: vi.fn(),
}));

vi.mock('./profileStore', () => ({
  useProfileStore: {
    getState: () => ({ profile: null }),
  },
}));

vi.mock('../lib/utils/date', async () => {
  const actual = await vi.importActual('../lib/utils/date');
  return {
    ...actual,
    getTodayKey: getTodayKeyMock,
  };
});

vi.mock('../lib/network/networkErrors', () => ({
  getUserFacingNetworkMessage: getUserFacingNetworkMessageMock,
}));

vi.mock('../lib/observability/errorReporter', () => ({
  reportError: reportErrorMock,
}));

vi.mock('../lib/observability/analytics', () => ({
  trackEvent: trackEventMock,
}));

vi.mock('../lib/observability/eventCatalog', () => ({
  analyticsEvents: {},
}));

vi.mock('../lib/stores/storeSafety', () => ({
  safeSetStoreState: (set, updater) => set(updater),
}));

const { useTodayLogStore } = await import('./todayLogStore');

function resetStore() {
  useTodayLogStore.setState({
    selectedDayId: '2026-03-28',
    daySummary: null,
    todaySummary: null,
    dayEntries: [],
    todayEntries: [],
    summaryLoading: false,
    entriesLoading: false,
    todaySummaryLoading: false,
    todayEntriesLoading: false,
    todayError: '',
    historyDays: [],
    historyDaysByRequestKey: {},
    historyLastFetchedAtByRequestKey: {},
    daySummaryLastFetchedAtByDay: {},
    dayEntriesLastFetchedAtByDay: {},
  });
}

describe('todayLogStore', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetStore();
  });

  it('reuses a fresh cached summary without refetching', async () => {
    const cachedSummary = { dayId: '2026-03-28', totalKcal: 1600 };

    useTodayLogStore.setState({
      todaySummary: cachedSummary,
      daySummaryLastFetchedAtByDay: { '2026-03-28': Date.now() },
    });

    const result = await useTodayLogStore.getState().loadDaySummary('user_123', '2026-03-28');

    expect(result).toEqual(cachedSummary);
    expect(getDaySummaryMock).not.toHaveBeenCalled();
    expect(useTodayLogStore.getState().todaySummary).toEqual(cachedSummary);
    expect(useTodayLogStore.getState().todaySummaryLoading).toBe(false);
  });

  it('toggles loading state and stores a fetched today summary', async () => {
    const fetchedSummary = { dayId: '2026-03-28', totalKcal: 1825 };
    let sawLoadingState = false;

    getDaySummaryMock.mockImplementation(async () => {
      sawLoadingState = useTodayLogStore.getState().todaySummaryLoading;
      return fetchedSummary;
    });

    const result = await useTodayLogStore.getState().loadDaySummary('user_123', '2026-03-28');

    expect(getDaySummaryMock).toHaveBeenCalledWith('user_123', '2026-03-28');
    expect(sawLoadingState).toBe(true);
    expect(result).toEqual(fetchedSummary);
    expect(useTodayLogStore.getState().todaySummary).toEqual(fetchedSummary);
    expect(useTodayLogStore.getState().todaySummaryLoading).toBe(false);
    expect(useTodayLogStore.getState().daySummaryLastFetchedAtByDay['2026-03-28']).toBeTypeOf('number');
    expect(useTodayLogStore.getState().todayError).toBe('');
  });
});
