import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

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

vi.mock('./components/ProjectionInputsPanel', () => ({
  default: () => <div>projection-inputs</div>,
}));

vi.mock('./components/ProjectionResultSection', () => ({
  default: () => <div>projection-result</div>,
}));

vi.mock('./components/ProjectionAnalysisSection', () => ({
  default: () => <div>projection-analysis</div>,
}));

vi.mock('./components/ProjectionDetailedReportOverlay', () => ({
  default: () => <div>projection-overlay</div>,
}));

import ProjectionSimulatorScreen from './ProjectionSimulatorScreen';

describe('ProjectionSimulatorScreen', () => {
  it('renders the redesigned simulator hero, input, and analysis sections', () => {
    render(<ProjectionSimulatorScreen />);

    expect(screen.getByText('projection-result')).toBeInTheDocument();
    expect(screen.getByText('projection-inputs')).toBeInTheDocument();
    expect(screen.getByText('projection-analysis')).toBeInTheDocument();
    expect(screen.queryByText('TARGET GUIDANCE')).not.toBeInTheDocument();
  });
});
