import { beforeEach, describe, expect, it, vi } from 'vitest';

const reconcileAutoLogEntriesMock = vi.fn();
const saveUserAutoLogStateMock = vi.fn();
const getTodayKeyMock = vi.fn(() => '2026-03-28');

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

vi.mock('./profileStore', async () => {
  const actual = await vi.importActual('./profileStore');
  return {
    ...actual,
    useProfileStore: {
      ...actual.useProfileStore,
      getState: () => ({ profile: null, setProfileLocal: vi.fn() }),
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
  getUserFacingNetworkMessage: vi.fn((_error, fallback) => fallback),
}));

vi.mock('../lib/observability/errorReporter', () => ({
  reportError: vi.fn(),
}));

vi.mock('../lib/observability/analytics', () => ({
  trackEvent: vi.fn(),
}));

vi.mock('../lib/observability/eventCatalog', () => ({
  analyticsEvents: {},
}));

vi.mock('../lib/stores/storeSafety', () => ({
  safeSetStoreState: (set, updater) => set(updater),
}));

const { useDailyLogStore } = await import('./dailyLogStore');
const { buildInitialDailyLogState } = await import('./dailyLogStore.state');

function resetStore() {
  useDailyLogStore.setState(buildInitialDailyLogState());
}

describe('autoLog.integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetStore();
  });

  it('treats client auto-log reconciliation as server-managed', async () => {
    const result = await useDailyLogStore.getState().reconcileAutoLogs('user_123', {
      todayKey: '2026-03-28',
      profile: { onboardingCompleted: true, autoLog: {} },
      templates: [{ id: 'tpl_breakfast', recurringLog: { enabled: true } }],
      isPremium: true,
    });

    expect(result).toMatchObject({
      createdEntries: [],
      skipped: true,
      serverManaged: true,
    });
    expect(reconcileAutoLogEntriesMock).not.toHaveBeenCalled();
    expect(saveUserAutoLogStateMock).not.toHaveBeenCalled();

    const state = useDailyLogStore.getState();
    expect(state.autoLogReconciling).toBe(false);
    expect(state.autoLogError).toBe('');
    expect(state.lastAutoLogReconciledDayKey).toBe('2026-03-28');
  });

  it('does not perform client writes for free users or users without recurring templates', async () => {
    const freeResult = await useDailyLogStore.getState().reconcileAutoLogs('user_123', {
      todayKey: '2026-03-28',
      profile: { onboardingCompleted: true, autoLog: {} },
      templates: [],
      isPremium: false,
    });

    expect(freeResult).toMatchObject({ skipped: true, serverManaged: true });
    expect(reconcileAutoLogEntriesMock).not.toHaveBeenCalled();
    expect(saveUserAutoLogStateMock).not.toHaveBeenCalled();
  });
});
