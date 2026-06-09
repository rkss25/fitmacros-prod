import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

const mockOpenPremiumPrompt = vi.fn();
const mockSetActiveTab = vi.fn();
const mockValues = {
  user: { uid: 'insights-user' },
  historyDays: [],
  targetState: { active: { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70 } },
  engineOutput: {
    behavior: { loggingCoverage: { score: 100 } },
    progress: { weightTrend: { ready: false } },
    recommendations: {},
    adaptive: {},
  },
  gateStates: {
    charts: {
      allowed: true,
      ready: true,
      loading: false,
      pending: false,
      locked: false,
      title: 'Charts',
      description: 'See deeper chart views, trend movement, and consistency patterns with Premium.',
    },
    advancedInsights: {
      allowed: true,
      ready: true,
      loading: false,
      pending: false,
      locked: false,
      title: 'Advanced insights',
      description: 'Unlock deeper nutrition trends, adherence patterns, and consistency signals.',
    },
  },
};

function setPremiumAccess(allowed) {
  mockValues.gateStates = {
    charts: {
      allowed,
      ready: true,
      loading: false,
      pending: false,
      locked: !allowed,
      title: 'Charts',
      description: 'See deeper chart views, trend movement, and consistency patterns with Premium.',
    },
    advancedInsights: {
      allowed,
      ready: true,
      loading: false,
      pending: false,
      locked: !allowed,
      title: 'Advanced insights',
      description: 'Unlock deeper nutrition trends, adherence patterns, and consistency signals.',
    },
  };
}

vi.mock('../../stores/authStore.selectors', () => ({
  useAuthUser: () => mockValues.user,
}));

vi.mock('../../stores/dailyLogStore.selectors', () => ({
  useHistoryDays: () => mockValues.historyDays,
  useLoadHistoryDaysAction: () => vi.fn(),
}));

vi.mock('../../stores/weightLogStore.selectors', () => ({
  useLoadWeightLogsAction: () => vi.fn(),
}));

vi.mock('../../stores/programPhaseStore.selectors', () => ({
  useLoadProgramPhasesAction: () => vi.fn(),
}));

vi.mock('../../stores/targetStore.selectors', () => ({
  useEngineTargetState: () => mockValues.targetState,
}));

vi.mock('../../stores/coreEngine.selectors', () => ({
  useCoreEngineOutput: () => mockValues.engineOutput,
}));

vi.mock('../../stores/billingStore.selectors', () => ({
  usePremiumGateState: (featureKey) => mockValues.gateStates[featureKey],
}));

vi.mock('../../stores/uiStore.selectors', () => ({
  useSetActiveTabAction: () => mockSetActiveTab,
}));

vi.mock('../../components/premium/usePremiumPrompt', () => ({
  default: () => ({
    openPremiumPrompt: mockOpenPremiumPrompt,
  }),
}));

vi.mock('./components/InsightsRangeToolbar', () => ({
  default: () => <div>insights-range-toolbar</div>,
}));

vi.mock('./components/InsightsHighlightsSection', () => ({
  default: () => <div>insights-highlights-section</div>,
}));

vi.mock('./components/InsightsTrendsSection', () => ({
  default: () => <div>insights-trends-section</div>,
}));

vi.mock('./components/InsightsSmartSection', () => ({
  default: () => <div>insights-smart-section</div>,
}));

const { default: InsightsScreen } = await import('./InsightsScreen');

describe('InsightsScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockValues.historyDays = [
      { dayId: '2026-04-01', totals: { kcal: 2100, proteinG: 130, carbsG: 210, fatG: 65 }, entryCount: 2 },
      { dayId: '2026-04-02', totals: { kcal: 2400, proteinG: 120, carbsG: 260, fatG: 85 }, entryCount: 3 },
    ];
    setPremiumAccess(true);
  });

  it('renders highlights plus premium chart and analysis sections when access is allowed', () => {
    render(<InsightsScreen />);

    expect(screen.getByText('insights-range-toolbar')).toBeInTheDocument();
    expect(screen.getByText('insights-highlights-section')).toBeInTheDocument();
    expect(screen.getByText('insights-trends-section')).toBeInTheDocument();
    expect(screen.getByText('insights-smart-section')).toBeInTheDocument();
  });

  it('keeps highlights visible while gating charts and advanced analysis for free users', () => {
    setPremiumAccess(false);

    render(<InsightsScreen />);

    expect(screen.getByText('insights-highlights-section')).toBeInTheDocument();
    expect(screen.queryByText('insights-trends-section')).not.toBeInTheDocument();
    expect(screen.queryByText('insights-smart-section')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Charts' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Advanced insights' })).toBeInTheDocument();
  });

  it('routes locked chart access to the shared premium prompt', () => {
    setPremiumAccess(false);

    render(<InsightsScreen />);

    fireEvent.click(screen.getAllByRole('button', { name: 'Go Premium' })[0]);

    expect(mockOpenPremiumPrompt).toHaveBeenCalledWith('charts', {
      title: 'Charts',
      description: 'Unlock deeper chart views, trend movement, and consistency patterns with Premium.',
    });
  });
});
