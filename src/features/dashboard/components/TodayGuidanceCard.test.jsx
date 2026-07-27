import React from 'react';
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

import {
  createBrainStrategy,
  BRAIN_STRATEGY_ACTION_TYPES,
  BRAIN_STRATEGY_OBJECTIVES,
  BRAIN_STRATEGY_REVIEW_TRIGGERS,
  BRAIN_STRATEGY_STATUSES,
  BRAIN_STRATEGY_LIFECYCLE_EVENTS,
} from '../../../core/engine/indexPublic';
import { buildTodayGuidanceCards } from '../lib/todayGuidance.js';
import TodayGuidanceCard from './TodayGuidanceCard.jsx';

function buildActiveStrategy() {
  return createBrainStrategy({
    status: BRAIN_STRATEGY_STATUSES.active,
    strategyId: 'strategy.today.logging-test',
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
    source: { recommendationType: 'improve_logging_first' },
    lifecycle: { event: BRAIN_STRATEGY_LIFECYCLE_EVENTS.continued },
  });
}

describe('TodayGuidanceCard strategy presentation', () => {
  it('shows the shared strategy focus and reveals the immediate action on expand', () => {
    const insights = buildTodayGuidanceCards({
      totals: { kcal: 1200, proteinG: 90, carbsG: 120, fatG: 40 },
      activeTarget: { kcal: 2000, proteinG: 150, carbsG: 200, fatG: 60, goal: 'cut' },
      todayEntriesCount: 3,
      todayDayId: '2026-07-21',
      engineOutput: { strategy: buildActiveStrategy() },
    });

    render(<TodayGuidanceCard insights={insights} />);

    expect(screen.getByText('Current focus: Build a complete logging week')).toBeInTheDocument();
    expect(screen.getByText('In progress')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /expand guidance/i }));

    expect(screen.getByText(/Do this now: Complete each day of logging/i)).toBeInTheDocument();
    expect(screen.getByText('Review point: after 5 complete logging days.')).toBeInTheDocument();
  });
});
