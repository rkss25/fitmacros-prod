import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';

const mockValues = {
  user: { uid: 'history-user' },
  historyDays: [],
  historyEntriesByDay: {},
  historyEntriesLoadingByDay: {},
  historyLoading: false,
  historyError: '',
  targetState: { active: { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70 } },
  templates: [],
};

vi.mock('recharts', () => ({
  Bar: ({ children }) => React.createElement('div', { 'data-recharts-component': 'Bar' }, children),
  BarChart: ({ children }) => React.createElement('div', { 'data-recharts-component': 'BarChart' }, children),
  CartesianGrid: () => React.createElement('div', { 'data-recharts-component': 'CartesianGrid' }),
  Cell: ({ children, fill, fillOpacity }) => React.createElement('div', { 'data-recharts-component': 'Cell', 'data-fill': fill, 'data-fill-opacity': String(fillOpacity ?? 1) }, children),
  Line: () => React.createElement('div', { 'data-recharts-component': 'Line' }),
  Pie: ({ children }) => React.createElement('div', { 'data-recharts-component': 'Pie' }, children),
  PieChart: ({ children }) => React.createElement('svg', { 'data-recharts-component': 'PieChart' }, children),
  ResponsiveContainer: ({ children }) => React.createElement('div', { 'data-recharts-component': 'ResponsiveContainer' }, children),
  Tooltip: () => React.createElement('div', { 'data-recharts-component': 'Tooltip' }),
  XAxis: () => React.createElement('div', { 'data-recharts-component': 'XAxis' }),
  YAxis: () => React.createElement('div', { 'data-recharts-component': 'YAxis' }),
}));

vi.mock('../../stores/authStore.selectors', () => ({
  useAuthUser: () => mockValues.user,
}));

vi.mock('../../stores/targetStore.selectors', () => ({
  useEngineTargetState: () => mockValues.targetState,
}));

vi.mock('../../stores/templateStore.selectors', () => ({
  useTemplates: () => mockValues.templates,
  useSetTemplateFavoriteAction: () => vi.fn(() => Promise.resolve(true)),
}));

vi.mock('../../stores/dailyLogStore.selectors', () => ({
  useHistoryDays: () => mockValues.historyDays,
  useHistoryEntriesByDay: () => mockValues.historyEntriesByDay,
  useHistoryEntriesLoadingByDay: () => mockValues.historyEntriesLoadingByDay,
  useHistoryLoading: () => mockValues.historyLoading,
  useHistoryError: () => mockValues.historyError,
  useClearHistoryErrorAction: () => vi.fn(),
  useLoadHistoryDaysAction: () => vi.fn(),
  useLoadHistoryEntriesAction: () => vi.fn(),
  useRemoveDayEntryAction: () => vi.fn(() => Promise.resolve()),
  useSaveDayAdjustmentAction: () => vi.fn(() => Promise.resolve()),
}));

vi.mock('../../stores/billingStore.selectors', () => ({
  useFeatureAccess: () => ({ allowed: false, limit: 30 }),
  useFeatureAllowed: () => false,
}));

vi.mock('../../stores/uiStore.selectors', () => ({
  useResolveFeedbackAction: () => vi.fn(),
  useShowFeedbackToastAction: () => vi.fn(),
}));

vi.mock('../../components/premium/usePremiumPrompt', () => ({
  default: () => ({
    openPremiumPrompt: vi.fn(),
    premiumPromptModal: null,
  }),
}));

vi.mock('../../components/ads/AdSlot', () => ({ default: () => null }));
vi.mock('../../components/ui/DateRangeControls', () => ({ default: () => <div>date-range-controls</div> }));
vi.mock('../../components/ui/ActionMenu', () => ({ default: () => null }));
vi.mock('../../components/ui/BottomComposer', () => ({ default: ({ children }) => <div>{children}</div> }));

const { default: HistoryScreen } = await import('./HistoryScreen');

describe('HistoryScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockValues.historyDays = [];
    mockValues.historyEntriesByDay = {};
    mockValues.historyEntriesLoadingByDay = {};
    mockValues.historyLoading = false;
    mockValues.historyError = '';
    mockValues.templates = [];
  });

  afterEach(() => {
    cleanup();
  });

  it('does not render generic guidance cards anymore', async () => {
    mockValues.historyDays = [
      { dayId: '2026-04-01', totals: { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70 }, entryCount: 3 },
    ];

    render(<HistoryScreen />);

    await waitFor(() => {
      expect(screen.getByText('Avg Calories')).toBeInTheDocument();
      expect(screen.getByText('Avg Macros')).toBeInTheDocument();
      expect(screen.getByText('Consistency')).toBeInTheDocument();
      expect(screen.getByText('Adherence')).toBeInTheDocument();
      expect(screen.getAllByText('Calories').length).toBeGreaterThan(0);
      expect(screen.getByText('Protein')).toBeInTheDocument();
      expect(screen.getByText('Carbs')).toBeInTheDocument();
      expect(screen.getByText('Fat')).toBeInTheDocument();
      expect(screen.queryByText('GUIDANCE')).not.toBeInTheDocument();
    });
  });
});
