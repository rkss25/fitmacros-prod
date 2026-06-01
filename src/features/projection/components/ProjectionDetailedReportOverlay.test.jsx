import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import { simulateNutritionScenario } from '../projectionEngine';
import ProjectionDetailedReportOverlay from './ProjectionDetailedReportOverlay';

const scenario = {
  sex: 'male',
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
  consistency: 85,
  calorieBias: 0,
  proteinAdherence: 90,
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
  it('renders the shared close action without throwing and calls onClose', () => {
    const props = buildOverlayProps();

    render(<ProjectionDetailedReportOverlay {...props} />);

    expect(screen.getByRole('dialog', { name: /projection report/i })).toBeInTheDocument();
    expect(screen.getAllByText('Projection').length).toBeGreaterThan(0);
    expect(screen.getByText('Methodology')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Close projection report'));

    expect(props.onClose).toHaveBeenCalledTimes(1);
  });
});
