import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';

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
  it('renders the simulator chart, analysis, and configuration sections in order', () => {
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
});
