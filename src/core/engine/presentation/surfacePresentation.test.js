import { describe, expect, it } from 'vitest';

import { createBrainStrategy } from '../strategy/strategyContract.js';
import {
  BRAIN_STRATEGY_ACTION_TYPES,
  BRAIN_STRATEGY_OBJECTIVES,
  BRAIN_STRATEGY_REVIEW_TRIGGERS,
  BRAIN_STRATEGY_STATUSES,
} from '../strategy/strategyTypes.js';
import { BRAIN_STRATEGY_LIFECYCLE_EVENTS } from '../strategy/strategyLifecycleTypes.js';
import {
  ENGINE_SURFACE_ROLES,
  buildEngineSurfacePresentation,
  buildHistorySurfacePresentation,
  buildInsightsSurfacePresentation,
  buildProjectionSurfacePresentation,
  buildTodaySurfacePresentation,
} from './surfacePresentation';

describe('surfacePresentation', () => {
  const activeTarget = { kcal: 2000, proteinG: 150, carbsG: 200, fatG: 60, goal: 'cut' };
  const loggedDay = {
    dayId: '2026-05-28',
    date: '2026-05-28',
    entryCount: 2,
    totals: { kcal: 1800, proteinG: 125, carbsG: 180, fatG: 55 },
  };

  it('defines explicit product roles for Today, Insights, Projection, and History', () => {
    expect(ENGINE_SURFACE_ROLES.today.intent).toBe('immediate_action');
    expect(ENGINE_SURFACE_ROLES.insights.intent).toBe('range_analysis');
    expect(ENGINE_SURFACE_ROLES.projection.intent).toBe('scenario_planning');
    expect(ENGINE_SURFACE_ROLES.history.intent).toBe('evidence_review');
  });

  it('builds a Today model through the shared surface contract', () => {
    const model = buildTodaySurfacePresentation({
      totals: loggedDay.totals,
      activeTarget,
      todayEntriesCount: 2,
      historyDays: [loggedDay],
      todayDayId: '2026-05-28',
    });

    expect(model.surface).toBe('today');
    expect(model.intent).toBe('immediate_action');
    expect(model.guidanceCards).toBe(model.cards);
    expect(Array.isArray(model.cards)).toBe(true);
  });

  it('builds an Insights model through the shared surface contract', () => {
    const model = buildInsightsSurfacePresentation({
      historyDays: [loggedDay],
      activeTarget,
      range: { startDate: '2026-05-28', endDate: '2026-05-28' },
      engineOutput: {
        context: { range: { loggedDays: 1, totalDays: 1 } },
        behavior: { loggingCoverage: { score: 100 } },
      },
    });

    expect(model.surface).toBe('insights');
    expect(model.intent).toBe('range_analysis');
    expect(model.smartCards).toBe(model.cards);
    expect(Array.isArray(model.cards)).toBe(true);
  });


  it('prepends one shared active strategy while preserving surface-owned analysis', () => {
    const strategy = createBrainStrategy({
      status: BRAIN_STRATEGY_STATUSES.active,
      strategyId: 'strategy.shared.logging-test',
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
    const engineOutput = {
      strategy,
      context: { range: { loggedDays: 1, totalDays: 1 } },
      behavior: { loggingCoverage: { score: 100 } },
    };
    const today = buildTodaySurfacePresentation({
      totals: loggedDay.totals,
      activeTarget,
      todayEntriesCount: 2,
      historyDays: [loggedDay],
      todayDayId: '2026-05-28',
      engineOutput,
    });
    const insights = buildInsightsSurfacePresentation({
      historyDays: [loggedDay],
      activeTarget,
      range: { startDate: '2026-05-28', endDate: '2026-05-28' },
      engineOutput,
    });

    expect(today.cards[0].title).toBe('Current focus: Build a complete logging week');
    expect(insights.cards[0].title).toBe(today.cards[0].title);
    expect(today.analysisCards.length).toBeGreaterThan(0);
    expect(insights.analysisCards.length).toBeGreaterThan(0);
    expect(today.cards.slice(2)).toEqual(today.analysisCards);
    expect(insights.cards.slice(4)).toEqual(insights.analysisCards);
  });

  it('builds a History model through the shared surface contract', () => {
    const model = buildHistorySurfacePresentation({
      historyDays: [loggedDay],
      activeTarget,
      range: { startDate: '2026-05-28', endDate: '2026-05-28' },
    });

    expect(model.surface).toBe('history');
    expect(model.intent).toBe('evidence_review');
    expect(model.insights.loggedDayCount).toBe(1);
    expect(model.insights.averageCalories).toBe(1800);
  });

  it('wraps Projection engine output without changing its engine payload', () => {
    const engineOutput = {
      presentation: { smartInsights: [{ id: 'projection-card' }], guidance: { title: 'Projected' } },
      recommendations: { primary: { id: 'primary' } },
      context: { target: { activeTarget } },
    };
    const model = buildProjectionSurfacePresentation({ engineOutput, scenario: { calories: 1800 } });

    expect(model.surface).toBe('projection');
    expect(model.intent).toBe('scenario_planning');
    expect(model.engineOutput).toBe(engineOutput);
    expect(model.smartInsights).toEqual([{ id: 'projection-card' }]);
  });

  it('routes generic surface requests to the correct builder', () => {
    const model = buildEngineSurfacePresentation('history', {
      historyDays: [loggedDay],
      activeTarget,
    });

    expect(model.surface).toBe('history');
    expect(model.insights.totalCalories).toBe(1800);
  });
});
