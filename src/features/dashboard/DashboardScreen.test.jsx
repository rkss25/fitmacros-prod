import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';

// ── Mock all store selectors ──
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
};

vi.mock('../../stores/authStore.selectors', () => ({
  useAuthUser: () => mockStoreValues.user,
}));

vi.mock('../../stores/targetStore.selectors', () => ({
  useActiveTarget: () => mockStoreValues.activeTarget,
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
}));

vi.mock('../../stores/uiStore.selectors', () => ({
  useDashboardHeroWidgets: () => mockStoreValues.heroWidgets,
  useDashboardLogExpanded: () => mockStoreValues.dashboardLogExpanded,
  useSetDashboardLogExpandedAction: () => vi.fn(),
  useResolveFeedbackAction: () => vi.fn(),
}));

vi.mock('../../stores/billingStore.selectors', () => ({
  useFeatureAllowed: () => false,
  usePlanKey: () => 'free',
}));

// Mock recharts completely — include every export the dashboard tree uses
const MockChartContainer = ({ children }) => React.createElement('div', { 'data-testid': 'mock-chart' }, children);
vi.mock('recharts', () => ({
  AreaChart: MockChartContainer,
  Area: () => null,
  BarChart: MockChartContainer,
  Bar: () => null,
  PieChart: MockChartContainer,
  Pie: () => null,
  Cell: () => null,
  Sector: () => null,
  CartesianGrid: () => null,
  XAxis: () => null,
  YAxis: () => null,
  Tooltip: () => null,
  ResponsiveContainer: ({ children }) => React.createElement('div', null, children),
  ReferenceLine: () => null,
}));

vi.mock('../../components/ads/AdSlot', () => ({
  default: () => null,
}));

vi.mock('../../components/premium/usePremiumPrompt', () => ({
  default: () => ({
    openPremiumPrompt: vi.fn(),
    premiumPromptModal: null,
  }),
}));

const { default: DashboardScreen } = await import('./DashboardScreen');

describe('DashboardScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockStoreValues.todayTotals = { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 };
    mockStoreValues.todayEntries = [];
    mockStoreValues.todayError = '';
    mockStoreValues.todaySummaryLoading = false;
    mockStoreValues.todayEntriesLoading = false;
  });

  afterEach(() => {
    cleanup();
  });

  it('renders the dashboard with zero-state when no entries exist', async () => {
    render(React.createElement(DashboardScreen));

    await waitFor(() => {
      expect(screen.getByText(/remaining/i)).toBeInTheDocument();
    });
  });

  it('shows remaining calories based on target', async () => {
    mockStoreValues.todayTotals = { kcal: 800, proteinG: 60, carbsG: 80, fatG: 30 };

    render(React.createElement(DashboardScreen));

    await waitFor(() => {
      // 2200 - 800 = 1400 remaining
      expect(screen.getByText('1,400')).toBeInTheDocument();
    });
  });

  it('displays entry names when entries exist', async () => {
    mockStoreValues.todayEntries = [
      { id: 'e1', templateName: 'Chicken', category: 'lunch', servings: 1, proteinG: 30, carbsG: 10, fatG: 5, kcal: 200, source: 'manual' },
      { id: 'e2', templateName: 'Rice', category: 'lunch', servings: 1, proteinG: 5, carbsG: 40, fatG: 1, kcal: 180, source: 'manual' },
    ];
    mockStoreValues.todayTotals = { kcal: 380, proteinG: 35, carbsG: 50, fatG: 6 };

    render(React.createElement(DashboardScreen));

    await waitFor(() => {
      expect(screen.getByText('Chicken')).toBeInTheDocument();
      expect(screen.getByText('Rice')).toBeInTheDocument();
    });
  });

  it('shows error notice when todayError is set', async () => {
    mockStoreValues.todayError = 'Unable to load today\'s log right now.';

    render(React.createElement(DashboardScreen));

    await waitFor(() => {
      expect(screen.getByText(/unable to load/i)).toBeInTheDocument();
    });
  });
});
