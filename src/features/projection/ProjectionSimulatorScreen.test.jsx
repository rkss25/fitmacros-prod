import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';

const mockOpenPremiumPrompt = vi.fn();
const mockSetActiveTab = vi.fn();
let mockPremiumGateState = {
  allowed: true,
  ready: true,
  loading: false,
  pending: false,
  locked: false,
  title: 'Simulator',
  description: 'Try Premium free for 14 days to plan target changes with Simulator, unlock full ranges, exports, and an ad-free workspace.',
};

vi.mock('../../stores/profileStore.selectors', () => ({
  useSavedProfile: () => ({
    sex: 'male',
    dateOfBirth: '1990-01-01',
    heightCm: 180,
    currentWeightKg: 80,
    targetWeightKg: 75,
    activityLevel: 'moderate',
    goal: 'cut',
  }),
}));

vi.mock('../../stores/dailyLogStore.selectors', () => ({
  useHistoryDays: () => [],
}));

vi.mock('../../stores/billingStore.selectors', () => ({
  usePremiumGateState: () => mockPremiumGateState,
}));

vi.mock('../../stores/uiStore.selectors', () => ({
  useSetActiveTabAction: () => mockSetActiveTab,
}));

vi.mock('../../components/premium/usePremiumPrompt', () => ({
  default: () => ({
    openPremiumPrompt: mockOpenPremiumPrompt,
    premiumPromptModal: null,
  }),
}));

vi.mock('./components/ProjectionInputsPanel', () => ({
  default: () => <div>projection-inputs</div>,
}));

vi.mock('./components/ProjectionChartCard', () => ({
  default: () => <div>projection-chart</div>,
}));

vi.mock('./components/ProjectionAnalysisSection', () => ({
  default: () => <div>projection-analysis</div>,
}));

vi.mock('./components/ProjectionDetailedReportOverlay', () => ({
  default: () => <div>projection-overlay</div>,
}));

import ProjectionSimulatorScreen from './ProjectionSimulatorScreen';

describe('ProjectionSimulatorScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPremiumGateState = {
      allowed: true,
      ready: true,
      loading: false,
      pending: false,
      locked: false,
      title: 'Simulator',
      description: 'Try Premium free for 14 days to plan target changes with Simulator, unlock full ranges, exports, and an ad-free workspace.',
    };
  });

  it('renders the simulator chart, analysis, and configuration sections in order for Premium users', () => {
    render(<ProjectionSimulatorScreen />);

    const page = screen.getByText('projection-chart').closest('section');
    const content = within(page || document.body);

    expect(content.getByText('projection-chart')).toBeInTheDocument();
    expect(content.getByText('projection-analysis')).toBeInTheDocument();
    expect(content.getByText('projection-inputs')).toBeInTheDocument();
    expect(screen.queryByText('projection-result')).not.toBeInTheDocument();
    expect(screen.queryByText('TARGET GUIDANCE')).not.toBeInTheDocument();

    const chart = screen.getByText('projection-chart');
    const analysis = screen.getByText('projection-analysis');
    const inputs = screen.getByText('projection-inputs');

    expect(Boolean(chart.compareDocumentPosition(analysis) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
    expect(Boolean(analysis.compareDocumentPosition(inputs) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
  });

  it('blocks direct simulator access for free users', () => {
    mockPremiumGateState = {
      allowed: false,
      ready: true,
      loading: false,
      pending: false,
      locked: true,
      title: 'Simulator',
      description: 'Try Premium free for 14 days to plan target changes with Simulator, unlock full ranges, exports, and an ad-free workspace.',
    };

    render(<ProjectionSimulatorScreen />);

    expect(screen.queryByText('projection-chart')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Simulator' })).toBeInTheDocument();
    expect(screen.getByText('Try Premium free for 14 days to plan target changes with Simulator, unlock full ranges, exports, and an ad-free workspace.')).toBeInTheDocument();
  });

  it('routes the locked simulator call to the shared premium prompt', () => {
    mockPremiumGateState = {
      allowed: false,
      ready: true,
      loading: false,
      pending: false,
      locked: true,
      title: 'Simulator',
      description: 'Try Premium free for 14 days to plan target changes with Simulator, unlock full ranges, exports, and an ad-free workspace.',
    };

    render(<ProjectionSimulatorScreen />);

    fireEvent.click(screen.getByRole('button', { name: 'View Plans' }));

    expect(mockOpenPremiumPrompt).toHaveBeenCalledWith('simulator', {
      title: 'Simulator',
      description: 'Try Premium free for 14 days to plan target changes with Simulator, unlock full ranges, exports, and an ad-free workspace.',
    });
  });

  it('does not flash a locked simulator state while billing access is restoring', () => {
    mockPremiumGateState = {
      allowed: false,
      ready: false,
      loading: true,
      pending: true,
      locked: false,
      title: 'Simulator',
      description: 'Try Premium free for 14 days to plan target changes with Simulator, unlock full ranges, exports, and an ad-free workspace.',
    };

    render(<ProjectionSimulatorScreen />);

    expect(screen.queryByText('projection-chart')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'View Plans' })).not.toBeInTheDocument();
    expect(screen.getByText('Checking access…')).toBeInTheDocument();
  });
});
