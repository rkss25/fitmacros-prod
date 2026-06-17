import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import { simulateNutritionScenario } from '../projectionEngine';
import ProjectionDetailedReportOverlay from './ProjectionDetailedReportOverlay';

const scenario = {
  sex: 'male',
  birthDate: '1990-01-01',
  age: 35,
  heightCm: 180,
  currentWeightKg: 90,
  targetWeightKg: 78,
  activityLevel: 'moderate',
  goal: 'cut',
  calories: 2100,
  macroMode: 'grams',
  proteinInput: 170,
  carbsInput: 200,
  fatInput: 60,
  execution: 85,
  calorieBias: 0,
  activityBias: -4,
  proteinBias: -10,
  recoveryQuality: 70,
  planningMode: 'horizon',
  horizonMode: '12w',
};

function buildOverlayProps(overrides = {}) {
  const simulation = simulateNutritionScenario(scenario, []);

  return {
    onClose: vi.fn(),
    scenario,
    referenceMetrics: simulation.referenceMetrics,
    macroPlan: simulation.macroPlan,
    metrics: simulation.metrics,
    adaptiveRecommendation: simulation.adaptiveRecommendation,
    chart: simulation.chart,
    insights: simulation.insights,
    sensitivities: simulation.sensitivities,
    checkpoints: simulation.checkpoints,
    scenarios: simulation.scenarios,
    plateau: simulation.plateau,
    targetDatePlan: simulation.targetDatePlan,
    ...overrides,
  };
}

afterEach(() => {
  cleanup();
  document.body.innerHTML = '';
});

describe('ProjectionDetailedReportOverlay', () => {
  it('renders the composer-style report sheet without a close button', () => {
    const props = buildOverlayProps();

    render(<ProjectionDetailedReportOverlay {...props} />);

    expect(screen.getByRole('dialog', { name: /projection report/i })).toBeInTheDocument();
    expect(screen.getByText('Projection Report')).toBeInTheDocument();
    expect(screen.getAllByText('Projection').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Path Comparison').length).toBeGreaterThan(0);
    expect(screen.getByText('Methodology')).toBeInTheDocument();
    expect(screen.getByText('Adaptive Path')).toBeInTheDocument();
    expect(screen.getByText('Sustainable Path')).toBeInTheDocument();
    expect(screen.getByText('Baseline Path')).toBeInTheDocument();
    expect(screen.getByText('Execution')).toBeInTheDocument();
    expect(screen.getByText('Birth Date')).toBeInTheDocument();
    expect(screen.getByText('Height')).toBeInTheDocument();
    expect(screen.getByText('Activity Bias')).toBeInTheDocument();
    expect(screen.getByText('Protein Bias')).toBeInTheDocument();
    expect(screen.getByText('Recovery Quality')).toBeInTheDocument();
    expect(screen.queryByLabelText('Close projection report')).not.toBeInTheDocument();
  });

  it('can be closed by dragging the handle down', () => {
    const props = buildOverlayProps();

    render(<ProjectionDetailedReportOverlay {...props} />);

    const handle = screen.getByTestId('projection-report-drag-handle');
    fireEvent.pointerDown(handle, { pointerId: 1, clientY: 100, pointerType: 'touch' });
    fireEvent.pointerMove(handle, { pointerId: 1, clientY: 230, pointerType: 'touch' });
    fireEvent.pointerUp(handle, { pointerId: 1, clientY: 230, pointerType: 'touch' });

    expect(props.onClose).toHaveBeenCalledTimes(1);
  });
});
