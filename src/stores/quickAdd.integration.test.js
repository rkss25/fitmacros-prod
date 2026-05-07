import { beforeEach, describe, expect, it, vi } from 'vitest';

const logCustomDayEntryMock = vi.fn();
const getTodayKeyMock = vi.fn(() => '2026-03-28');
const reportErrorMock = vi.fn();
const trackEventMock = vi.fn();
const getUserFacingNetworkMessageMock = vi.fn((_error, fallback) => fallback);

vi.mock('../lib/firebase/dailyLogRepo', () => ({
  getDaySummary: vi.fn(),
  listDayEntries: vi.fn(),
  logEntryFromTemplate: vi.fn(),
  logCustomDayEntry: logCustomDayEntryMock,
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
    getState: () => ({ profile: null, setProfileLocal: vi.fn() }),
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
  analyticsEvents: {
    foodLogCreated: 'food_log_created',
    foodLogCreateFailed: 'food_log_create_failed',
  },
}));

vi.mock('../lib/stores/storeSafety', () => ({
  safeSetStoreState: (set, updater) => set(updater),
}));

const { useDailyLogStore } = await import('./dailyLogStore');
const { buildInitialDailyLogState } = await import('./dailyLogStore.state');

function resetStore() {
  useDailyLogStore.setState(buildInitialDailyLogState());
}

describe('quickAdd.integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetStore();
  });

  it('logs a quick-add entry into today, replaces stale state, and blocks duplicate in-flight submits', async () => {
    const todayKey = '2026-03-28';
    const staleEntry = {
      id: 'entry_quick_add_1',
      dayId: todayKey,
      templateName: 'Chicken Rice',
      category: 'lunch',
      servings: 1,
      proteinG: 20,
      carbsG: 30,
      fatG: 10,
      kcal: 290,
      createdAt: 100,
      source: 'manual',
    };
    const staleSummary = {
      dayId: todayKey,
      totals: { proteinG: 20, carbsG: 30, fatG: 10, kcal: 290 },
    };

    useDailyLogStore.setState({
      selectedDayId: todayKey,
      todayEntries: [staleEntry],
      dayEntries: [staleEntry],
      todaySummary: staleSummary,
      daySummary: staleSummary,
      historyEntriesByDay: { [todayKey]: [staleEntry] },
      historyDays: [staleSummary],
    });

    let resolveRepoCall;
    logCustomDayEntryMock.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveRepoCall = resolve;
        })
    );

    const quickAddPayload = {
      name: 'Chicken Rice',
      category: 'lunch',
      servings: 1,
      proteinG: 35,
      carbsG: 45,
      fatG: 12,
      kcal: 428,
    };

    const firstRequest = useDailyLogStore
      .getState()
      .logCustomEntry('user_123', quickAddPayload, todayKey);

    expect(useDailyLogStore.getState().entryLogging).toBe(true);
    expect(useDailyLogStore.getState().activeLogRequestKey).toContain('Chicken Rice');

    const duplicateRequest = await useDailyLogStore
      .getState()
      .logCustomEntry('user_123', quickAddPayload, todayKey);

    expect(duplicateRequest).toBeNull();
    expect(logCustomDayEntryMock).toHaveBeenCalledTimes(1);

    resolveRepoCall({
      entry: {
        id: 'entry_quick_add_1',
        dayId: todayKey,
        templateName: 'Chicken Rice',
        category: 'lunch',
        servings: 1,
        proteinG: 35,
        carbsG: 45,
        fatG: 12,
        kcal: 428,
        createdAt: 200,
        source: 'manual',
      },
      summary: {
        dayId: todayKey,
        totals: { proteinG: 35, carbsG: 45, fatG: 12, kcal: 428 },
      },
    });

    const createdEntry = await firstRequest;
    const state = useDailyLogStore.getState();

    expect(createdEntry).toMatchObject({
      id: 'entry_quick_add_1',
      kcal: 428,
      proteinG: 35,
    });
    expect(state.entryLogging).toBe(false);
    expect(state.activeLogRequestKey).toBe('');
    expect(state.todayError).toBe('');

    expect(state.todayEntries).toHaveLength(1);
    expect(state.dayEntries).toHaveLength(1);
    expect(state.historyEntriesByDay[todayKey]).toHaveLength(1);

    expect(state.todayEntries[0]).toMatchObject({ id: 'entry_quick_add_1', kcal: 428 });
    expect(state.dayEntries[0]).toMatchObject({ id: 'entry_quick_add_1', kcal: 428 });
    expect(state.historyEntriesByDay[todayKey][0]).toMatchObject({
      id: 'entry_quick_add_1',
      kcal: 428,
    });

    expect(state.todaySummary).toMatchObject({
      dayId: todayKey,
      totals: { proteinG: 35, carbsG: 45, fatG: 12, kcal: 428 },
    });
    expect(state.daySummary).toMatchObject({
      dayId: todayKey,
      totals: { proteinG: 35, carbsG: 45, fatG: 12, kcal: 428 },
    });
    expect(state.historyDays[0]).toMatchObject({
      dayId: todayKey,
      totals: { proteinG: 35, carbsG: 45, fatG: 12, kcal: 428 },
    });
  });
});
