import { beforeEach, describe, expect, it, vi } from 'vitest';

const reconcileAutoLogEntriesMock = vi.fn();
const saveUserAutoLogStateMock = vi.fn();
const getTodayKeyMock = vi.fn(() => '2026-03-28');
const reportErrorMock = vi.fn();
const trackEventMock = vi.fn();
const getUserFacingNetworkMessageMock = vi.fn((_error, fallback) => fallback);

vi.mock('../lib/firebase/dailyLogRepo', () => ({
  getDaySummary: vi.fn(),
  listDayEntries: vi.fn(),
  logEntryFromTemplate: vi.fn(),
  logCustomDayEntry: vi.fn(),
  deleteDayEntry: vi.fn(),
  listDailySummaries: vi.fn(),
  listDailySummariesPage: vi.fn(),
  reconcileAutoLogEntries: reconcileAutoLogEntriesMock,
  upsertDayAdjustment: vi.fn(),
}));

vi.mock('../lib/firebase/profileRepo', () => ({
  saveUserAutoLogState: saveUserAutoLogStateMock,
  getUserProfile: vi.fn(),
  saveUserProfile: vi.fn(),
  setUserOnboardingCompleted: vi.fn(),
}));

const setProfileLocalMock = vi.fn();

vi.mock('./profileStore', async () => {
  const actual = await vi.importActual('./profileStore');
  return {
    ...actual,
    useProfileStore: {
      ...actual.useProfileStore,
      getState: () => ({
        profile: null,
        setProfileLocal: setProfileLocalMock,
      }),
    },
  };
});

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

const { useDailyLogStore } = await import('./dailyLogStore');
const { buildInitialDailyLogState } = await import('./dailyLogStore.state');
const { buildAutoLogTemplateStateSignature } = await import('../domain/autoLog');

function resetStore() {
  useDailyLogStore.setState(buildInitialDailyLogState());
}

describe('autoLog.integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetStore();
    saveUserAutoLogStateMock.mockResolvedValue({
      lastAutoLogCheckDayKey: '2026-03-28',
      lastEntitlementSyncDayKey: '2026-03-28',
      lastPremiumState: 'premium',
      lastTemplateStateSignature: 'sig',
      lastActiveDayKey: '2026-03-28',
      pendingDayKeys: [],
      unresolvedDayKeys: [],
    });
  });

  it('prioritizes today, batches a small backlog pass, merges created entries, and skips duplicate reruns', async () => {
    const recurringTemplates = [
      {
        id: 'tpl_breakfast',
        name: 'Recurring Breakfast',
        category: 'breakfast',
        defaultServings: 1,
        proteinG: 25,
        carbsG: 35,
        fatG: 10,
        kcal: 330,
        recurringLog: {
          enabled: true,
          isInfinite: true,
          startDate: '2026-01-01',
          endDate: '',
          daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
        },
      },
      {
        id: 'tpl_dinner',
        name: 'Recurring Dinner',
        category: 'dinner',
        defaultServings: 1,
        proteinG: 40,
        carbsG: 30,
        fatG: 15,
        kcal: 415,
        recurringLog: {
          enabled: true,
          isInfinite: true,
          startDate: '2026-01-01',
          endDate: '',
          daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
        },
      },
    ];

    reconcileAutoLogEntriesMock.mockImplementation(async (_uid, _templates, options) => {
      return {
        createdEntries: [
          {
            dayId: '2026-03-28',
            entry: {
              id: 'auto_today',
              dayId: '2026-03-28',
              templateName: 'Recurring Breakfast',
              category: 'breakfast',
              servings: 1,
              proteinG: 25,
              carbsG: 35,
              fatG: 10,
              kcal: 330,
              source: 'auto',
            },
            summary: {
              dayId: '2026-03-28',
              totals: { proteinG: 25, carbsG: 35, fatG: 10, kcal: 330 },
            },
          },
          {
            dayId: '2026-03-27',
            entry: {
              id: 'auto_prev',
              dayId: '2026-03-27',
              templateName: 'Recurring Dinner',
              category: 'dinner',
              servings: 1,
              proteinG: 40,
              carbsG: 30,
              fatG: 15,
              kcal: 415,
              source: 'auto',
            },
            summary: {
              dayId: '2026-03-27',
              totals: { proteinG: 40, carbsG: 30, fatG: 15, kcal: 415 },
            },
          },
        ],
      };
    });

    const templateStateSignature = buildAutoLogTemplateStateSignature(recurringTemplates);

    const profile = {
      onboardingCompleted: true,
      profile: { displayName: 'Fit User' },
      autoLog: {
        lastAutoLogCheckDayKey: '2026-01-01',
        lastEntitlementSyncDayKey: '2026-01-01',
        lastPremiumState: 'premium',
        lastTemplateStateSignature: templateStateSignature,
        lastActiveDayKey: '2026-01-01',
        pendingDayKeys: ['2026-03-27'],
        unresolvedDayKeys: [],
      },
    };

    saveUserAutoLogStateMock.mockResolvedValueOnce({
      lastAutoLogCheckDayKey: '2026-03-28',
      lastEntitlementSyncDayKey: '2026-03-28',
      lastPremiumState: 'premium',
      lastTemplateStateSignature: templateStateSignature,
      lastActiveDayKey: '2026-03-28',
      pendingDayKeys: ['2026-03-27'],
      unresolvedDayKeys: [],
    });

    const result = await useDailyLogStore.getState().reconcileAutoLogs('user_123', {
      todayKey: '2026-03-28',
      profile,
      templates: recurringTemplates,
      isPremium: true,
    });

    expect(reconcileAutoLogEntriesMock).toHaveBeenCalledTimes(1);
    const reconcileArgs = reconcileAutoLogEntriesMock.mock.calls[0][2];
    expect(reconcileArgs.todayKey).toBe('2026-03-28');
    expect(reconcileArgs.dayKeys).toEqual(['2026-03-28']);

    expect(result.skipped).toBe(false);
    expect(result.createdEntries).toHaveLength(2);
    expect(result.hasMore).toBe(true);

    const state = useDailyLogStore.getState();
    expect(state.todayEntries[0]).toMatchObject({ id: 'auto_today', kcal: 330 });
    expect(state.todaySummary).toMatchObject({
      dayId: '2026-03-28',
      totals: { proteinG: 25, carbsG: 35, fatG: 10, kcal: 330 },
    });
    expect(state.historyEntriesByDay['2026-03-27'][0]).toMatchObject({
      id: 'auto_prev',
      kcal: 415,
    });
    expect(state.historyDays).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ dayId: '2026-03-28' }),
        expect.objectContaining({ dayId: '2026-03-27' }),
      ])
    );
    expect(state.lastAutoLogReconciledDayKey).toBe('2026-03-28');
    expect(state.autoLogReconciling).toBe(false);
    expect(saveUserAutoLogStateMock).toHaveBeenCalledTimes(1);
    expect(setProfileLocalMock).toHaveBeenCalledTimes(1);

    const secondRun = await useDailyLogStore.getState().reconcileAutoLogs('user_123', {
      todayKey: '2026-03-28',
      profile: {
        ...profile,
        autoLog: {
          ...profile.autoLog,
          lastAutoLogCheckDayKey: '2026-03-28',
          lastEntitlementSyncDayKey: '2026-03-28',
          lastPremiumState: 'premium',
          lastTemplateStateSignature: templateStateSignature,
          lastActiveDayKey: '2026-03-28',
          pendingDayKeys: [],
          unresolvedDayKeys: [],
        },
      },
      templates: recurringTemplates,
      isPremium: true,
    });

    expect(secondRun).toMatchObject({ skipped: true, createdEntries: [] });
    expect(reconcileAutoLogEntriesMock).toHaveBeenCalledTimes(1);
  });


  it('does not checkpoint or reconcile auto logs for free users or users without recurring templates', async () => {
    const freeResult = await useDailyLogStore.getState().reconcileAutoLogs('user_123', {
      todayKey: '2026-03-28',
      profile: { onboardingCompleted: true, autoLog: {} },
      templates: [],
      isPremium: false,
    });

    expect(freeResult).toMatchObject({ skipped: true, gated: true });
    expect(reconcileAutoLogEntriesMock).not.toHaveBeenCalled();
    expect(saveUserAutoLogStateMock).not.toHaveBeenCalled();

    resetStore();

    const noRecurringResult = await useDailyLogStore.getState().reconcileAutoLogs('user_123', {
      todayKey: '2026-03-28',
      profile: { onboardingCompleted: true, autoLog: {} },
      templates: [{ id: 'tpl_plain', name: 'Plain template' }],
      isPremium: true,
    });

    expect(noRecurringResult).toMatchObject({ skipped: true, gated: true });
    expect(reconcileAutoLogEntriesMock).not.toHaveBeenCalled();
    expect(saveUserAutoLogStateMock).not.toHaveBeenCalled();
  });
});
