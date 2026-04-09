import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';

const mockStoreValues = {
  user: { uid: 'user_123' },
  activeTarget: {
    kcal: 2200,
    proteinG: 160,
    carbsG: 220,
    fatG: 73,
    goal: 'maintain',
    currentWeightKg: 80,
    targetWeightKg: 78,
  },
  todayTotals: { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 },
  todayEntries: [],
  todaySummaryLoading: false,
  todayEntriesLoading: false,
  todayError: '',
  historyDays: [],
  dashboardLogExpanded: true,
  heroWidgets: ['calories'],
  highlightWidgets: [],
  templates: [],
};

const refreshTodayLog = vi.fn(() => Promise.resolve());

vi.mock('../../stores/authStore.selectors', () => ({
  useAuthUser: () => mockStoreValues.user,
}));

vi.mock('../../stores/templateStore.selectors', () => ({
  useTemplates: () => mockStoreValues.templates,
}));

vi.mock('../../stores/targetStore.selectors', () => ({
  useEngineTargetState: () => ({ active: mockStoreValues.activeTarget }),
}));

vi.mock('../../stores/coreEngine.selectors', () => ({
  useCoreEngineOutput: () => ({ behavior: {}, progress: {}, adaptive: {}, recommendations: {} }),
}));

vi.mock('../../stores/dailyLogStore.selectors', () => ({
  useTodayTotals: () => mockStoreValues.todayTotals,
  useTodayEntries: () => mockStoreValues.todayEntries,
  useTodaySummaryLoading: () => mockStoreValues.todaySummaryLoading,
  useTodayEntriesLoading: () => mockStoreValues.todayEntriesLoading,
  useTodayError: () => mockStoreValues.todayError,
  useClearTodayErrorAction: () => vi.fn(),
  useRemoveDayEntryAction: () => vi.fn(() => Promise.resolve()),
  useHistoryDays: () => mockStoreValues.historyDays,
  useLoadHistoryDaysAction: () => vi.fn(() => Promise.resolve()),
  useRefreshTodayLogAction: () => refreshTodayLog,
}));

vi.mock('../../stores/uiStore.selectors', async (importActual) => {
  const actual = await importActual();

  return {
    ...actual,
    useDashboardHeroWidgets: () => mockStoreValues.heroWidgets,
    useDashboardHighlightWidgets: () => mockStoreValues.highlightWidgets,
    useSetDashboardHighlightWidgetsAction: () => vi.fn(),
    useToggleDashboardHeroWidgetAction: () => vi.fn(),
    useDashboardLogExpanded: () => mockStoreValues.dashboardLogExpanded,
    useSetDashboardLogExpandedAction: () => vi.fn(),
    useResolveFeedbackAction: () => vi.fn(),
  };
});

vi.mock('../../stores/billingStore.selectors', () => ({
  useFeatureAllowed: () => false,
  usePlanKey: () => 'free',
}));

vi.mock('../../components/ads/AdSlot', () => ({
  default: () => <div>ad-slot</div>,
}));

const { default: DashboardScreen } = await import('./DashboardScreen');

describe('DashboardScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockStoreValues.todayTotals = { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 };
    mockStoreValues.todayEntries = [];
    mockStoreValues.historyDays = [];
    mockStoreValues.todayError = '';
    mockStoreValues.templates = [];
  });

  afterEach(() => {
    cleanup();
  });

  it('renders the entries section when today logs exist', async () => {
    mockStoreValues.todayEntries = [
      { id: '1', name: 'Chicken', loggedAt: '2026-04-01T10:00:00Z', kcal: 120 },
      { id: '2', name: 'Rice', loggedAt: '2026-04-01T12:00:00Z', kcal: 260 },
    ];
    mockStoreValues.todayTotals = {
      kcal: 380,
      proteinG: 35,
      carbsG: 50,
      fatG: 6,
    };

    render(React.createElement(DashboardScreen));

    await waitFor(() => {
      expect(screen.getByText('ENTRIES')).toBeInTheDocument();
      expect(screen.getByText('Logs')).toBeInTheDocument();
    });
  });

  it('renders the overview section without the old customize action', async () => {
    render(React.createElement(DashboardScreen));

    await waitFor(() => {
      expect(screen.getByText('OVERVIEW')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /customize/i })).not.toBeInTheDocument();
    });
  });

  it('renders goal-aware today guidance with the current dashboard UI', async () => {
    mockStoreValues.activeTarget = {
      kcal: 2166,
      proteinG: 132,
      carbsG: 315,
      fatG: 42,
      goal: 'cut',
    };
    mockStoreValues.todayEntries = [
      { id: '1', name: 'Lunch', loggedAt: '2026-04-01T12:00:00Z', kcal: 620 },
    ];
    mockStoreValues.todayTotals = {
      kcal: 2153,
      proteinG: 260,
      carbsG: 132,
      fatG: 65,
    };
    mockStoreValues.templates = [
      { id: 't1', name: 'ohohoho', kcal: 125, proteinG: 10, carbsG: 10, fatG: 5 },
    ];

    render(React.createElement(DashboardScreen));

    await waitFor(() => {
      expect(screen.getByText('GUIDANCE')).toBeInTheDocument();
      expect(screen.getByText(/no calorie room left|kcal over/i)).toBeInTheDocument();
      expect(screen.getByText(/carried as tomorrow energy flexibility/i)).toBeInTheDocument();
      expect(screen.queryByText(/ohohoho/)).not.toBeInTheDocument();
      expect(screen.queryByText('TODAY GUIDANCE')).not.toBeInTheDocument();
    });

  });
});
