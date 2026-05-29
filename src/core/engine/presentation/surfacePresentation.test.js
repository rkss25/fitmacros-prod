import { describe, expect, it } from 'vitest';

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
