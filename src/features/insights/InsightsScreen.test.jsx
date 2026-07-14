import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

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
};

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

vi.mock('../../components/ads/AdSlot', () => ({
  default: ({ placementKey }) => <div>ad-slot:{placementKey}</div>,
}));

const { default: InsightsScreen } = await import('./InsightsScreen');

describe('InsightsScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockValues.historyDays = [
      { dayId: '2026-04-01', totals: { kcal: 2100, proteinG: 130, carbsG: 210, fatG: 65 }, entryCount: 2 },
      { dayId: '2026-04-02', totals: { kcal: 2400, proteinG: 120, carbsG: 260, fatG: 85 }, entryCount: 3 },
    ];
  });

  it('renders the full insights surface while range access is handled by the toolbar', () => {
    render(<InsightsScreen />);

    expect(screen.getByText('insights-range-toolbar')).toBeInTheDocument();
    expect(screen.getByText('ad-slot:insightsMain')).toBeInTheDocument();
    expect(screen.getByText('insights-highlights-section')).toBeInTheDocument();
    expect(screen.getByText('insights-trends-section')).toBeInTheDocument();
    expect(screen.getByText('insights-smart-section')).toBeInTheDocument();
  });
});
