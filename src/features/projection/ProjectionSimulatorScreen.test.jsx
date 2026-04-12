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

vi.mock('./components/ProjectionStickySummary', () => ({
  default: () => <div>projection-summary</div>,
}));

vi.mock('./components/ProjectionInputsPanel', () => ({
  default: () => <div>projection-inputs</div>,
}));

vi.mock('./components/ProjectionDetailedReportOverlay', () => ({
  default: () => <div>projection-overlay</div>,
}));

import ProjectionSimulatorScreen from './ProjectionSimulatorScreen';

describe('ProjectionSimulatorScreen', () => {
  it('does not render shared target guidance for the scenario anymore', () => {
    render(<ProjectionSimulatorScreen />);

    expect(screen.getByText('projection-summary')).toBeInTheDocument();
    expect(screen.getByText('projection-inputs')).toBeInTheDocument();
    expect(screen.queryByText('TARGET GUIDANCE')).not.toBeInTheDocument();
  });
});
