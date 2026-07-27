import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';


import {
  createBrainStrategy,
  BRAIN_STRATEGY_ACTION_TYPES,
  BRAIN_STRATEGY_OBJECTIVES,
  BRAIN_STRATEGY_REVIEW_TRIGGERS,
  BRAIN_STRATEGY_STATUSES,
  BRAIN_STRATEGY_LIFECYCLE_EVENTS,
} from '../../../core/engine/indexPublic';
import InsightsSmartSection from './InsightsSmartSection';

describe('InsightsSmartSection', () => {
  afterEach(() => {
    cleanup();
  });
  it('renders structured analysis cards instead of a single guidance block', () => {
    render(
      <InsightsSmartSection
        historyDays={[
          { dayId: '2026-04-01', totals: { kcal: 2000, proteinG: 150, carbsG: 200, fatG: 60 }, entryCount: 3 },
          { dayId: '2026-04-02', totals: { kcal: 2400, proteinG: 90, carbsG: 260, fatG: 80 }, entryCount: 2 },
        ]}
        activeTarget={{ kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70 }}
        range={{ startDate: '2026-04-01', endDate: '2026-04-02' }}
        engineOutput={{ behavior: { loggingCoverage: { score: 100 } }, progress: { weightTrend: { ready: false } }, recommendations: {}, adaptive: {} }}
      />
    );

    expect(screen.queryByText('ANALYSIS')).not.toBeInTheDocument();
    // When calories are on target and variance is clean, the engine emits a merged clean-pattern card
    expect(screen.getByText(/2 days analysed/i)).toBeInTheDocument();
    expect(screen.getByText(/protein is running/i)).toBeInTheDocument();
  });

  it('renders the shared active strategy before the existing range analysis', () => {
    const strategy = createBrainStrategy({
      status: BRAIN_STRATEGY_STATUSES.active,
      strategyId: 'strategy.insights.logging-test',
      primaryObjective: BRAIN_STRATEGY_OBJECTIVES.improveLoggingConsistency,
      actions: [{
        type: BRAIN_STRATEGY_ACTION_TYPES.completeDailyLogging,
        priority: 100,
        parameters: { minimumCompleteDays: 5, horizonDays: 7 },
      }],
      successCriteria: [{
        type: 'complete_logging_days',
        targetValue: 5,
        unit: 'days',
      }],
      review: {
        trigger: BRAIN_STRATEGY_REVIEW_TRIGGERS.afterCompleteLoggingDays,
        threshold: 5,
      },
      confidence: 'moderate',
      source: { recommendationType: 'improve_logging_first' },
      lifecycle: { event: BRAIN_STRATEGY_LIFECYCLE_EVENTS.continued },
    });

    render(
      <InsightsSmartSection
        historyDays={[
          { dayId: '2026-04-01', totals: { kcal: 2000, proteinG: 150, carbsG: 200, fatG: 60 }, entryCount: 3 },
          { dayId: '2026-04-02', totals: { kcal: 2400, proteinG: 90, carbsG: 260, fatG: 80 }, entryCount: 2 },
        ]}
        activeTarget={{ kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70 }}
        range={{ startDate: '2026-04-01', endDate: '2026-04-02' }}
        engineOutput={{
          strategy,
          behavior: { loggingCoverage: { score: 100 } },
          progress: { weightTrend: { ready: false } },
          recommendations: {},
          adaptive: {},
        }}
      />
    );

    expect(screen.getByText('Current focus: Build a complete logging week')).toBeInTheDocument();
    expect(screen.getByText(/Why this plan: The current range does not yet contain enough reliable execution evidence/i)).toBeInTheDocument();
    expect(screen.getByText(/How progress is assessed: Success means 5 complete logging days/i)).toBeInTheDocument();
    expect(screen.getByText(/Protein is running about 40g low/i)).toBeInTheDocument();
  });

});
