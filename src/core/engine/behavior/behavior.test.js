import { describe, expect, it } from 'vitest';

import {
  buildEngineHistoryAdjustmentDraft,
  buildEngineHistoryBaseTotals,
  buildEngineHistoryInsights,
  buildEngineInsightsRules,
  computeEngineBehavior,
  computeEngineStrictAdherencePercent,
  getEngineHistoryRecommendedCalories,
  getEngineLoggingStreak,
} from './behavior';

const range = {
  startDate: '2026-03-01',
  endDate: '2026-03-07',
};

describe('engine behavior', () => {
  it('computes daily behavior aggregates', () => {
    const result = computeEngineBehavior({
      dateRange: {
        startDate: '2026-03-01',
        endDate: '2026-03-03',
      },
      todayKey: '2026-03-03',
      activeTarget: { kcal: 2000 },
      dailyLogs: [
        { dayId: '2026-03-01', entryCount: 2, totals: { kcal: 1900, proteinG: 150, carbsG: 180, fatG: 60 } },
        { dayId: '2026-03-03', entryCount: 1, totals: { kcal: 2100, proteinG: 155, carbsG: 190, fatG: 62 } },
      ],
    });

    expect(result.loggingCoverage.loggedDays).toBe(2);
    expect(result.loggingCoverage.totalDays).toBe(3);
    expect(result.calorieConsistency.score).toBeGreaterThan(0);
  });

  it('computes strict adherence percent deterministically', () => {
    expect(computeEngineStrictAdherencePercent(2000, 2000)).toBe(100);
    expect(computeEngineStrictAdherencePercent(1800, 2000)).toBe(90);
    expect(computeEngineStrictAdherencePercent(0, 0)).toBe(0);
  });

  it('builds insufficient-data insights rule when too few days are logged', () => {
    const rules = buildEngineInsightsRules({
      range,
      activeTarget: { kcal: 2200, proteinG: 160 },
      historyDays: [
        buildHistoryDay('2026-03-01', { kcal: 2200, proteinG: 160, carbsG: 200, fatG: 70 }),
        buildHistoryDay('2026-03-03', { kcal: 2100, proteinG: 150, carbsG: 195, fatG: 68 }),
      ],
    });

    expect(rules[0]).toMatchObject({
      id: 'insufficient-data',
      tone: 'info',
      priority: 100,
    });
  });

  it('builds deterministic history base totals from entries', () => {
    const result = buildEngineHistoryBaseTotals({
      entries: [
        { kcal: 200, proteinG: 20, carbsG: 10, fatG: 5 },
        { kcal: 300, proteinG: 30, carbsG: 15, fatG: 10 },
      ],
    });

    expect(result).toEqual({
      kcal: 500,
      proteinG: 50,
      carbsG: 25,
      fatG: 15,
    });
  });


  it('builds deterministic history adjustment draft with target fallback order', () => {
    expect(
      buildEngineHistoryAdjustmentDraft({
        targetTotals: { kcal: 2100, proteinG: 160, carbsG: 190, fatG: 70 },
        baseTotals: { kcal: 1800, proteinG: 140, carbsG: 150, fatG: 60 },
      })
    ).toEqual({
      kcal: '2100',
      proteinG: '160',
      carbsG: '190',
      fatG: '70',
    });

    expect(
      buildEngineHistoryAdjustmentDraft({
        targetTotals: null,
        baseTotals: { kcal: 1800, proteinG: 140, carbsG: 150, fatG: 60 },
      })
    ).toEqual({
      kcal: '1800',
      proteinG: '140',
      carbsG: '150',
      fatG: '60',
    });
  });

  it('derives recommended calories from macro grams for history adjustments', () => {
    expect(
      getEngineHistoryRecommendedCalories({ proteinG: '160', carbsG: '180', fatG: '70' })
    ).toBe(1990);
  });

  it('counts logging streaks from today backward only when today is logged', () => {
    expect(
      getEngineLoggingStreak([
        { dayId: '2026-04-02', entryCount: 1 },
        { dayId: '2026-04-03', entryCount: 1 },
        { dayId: '2026-04-04', entryCount: 1 },
      ], '2026-04-04')
    ).toBe(3);

    expect(
      getEngineLoggingStreak([
        { dayId: '2026-04-02', entryCount: 1 },
        { dayId: '2026-04-03', entryCount: 1 },
      ], '2026-04-04')
    ).toBe(0);
  });

  it('builds deterministic history aggregate insights from logged days only', () => {
    const result = buildEngineHistoryInsights({
      historyDays: [
        { dayId: '2026-04-01', entryCount: 2, totals: { kcal: 2000, proteinG: 150, carbsG: 180, fatG: 60 } },
        { dayId: '2026-04-02', entryCount: 0, totals: { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 } },
        { dayId: '2026-04-03', entryCount: 4, totals: { kcal: 2200, proteinG: 170, carbsG: 220, fatG: 80 } },
      ],
      activeTarget: { kcal: 2100, proteinG: 160, carbsG: 200, fatG: 70 },
      range: { startDate: '2026-04-01', endDate: '2026-04-03' },
    });

    expect(result.totalCalories).toBe(4200);
    expect(result.averageCalories).toBe(2100);
    expect(result.averageProtein).toBe(160);
    expect(result.averageCarbs).toBe(200);
    expect(result.averageFat).toBe(70);
    expect(result.loggedDayCount).toBe(2);
    expect(result.totalDayCount).toBe(3);
    expect(result.consistency).toBe(67);
    expect(result.adherence).toBe(100);
  });
});

function buildHistoryDay(dayId, totals) {
  return {
    dayId,
    entryCount: 1,
    totals,
  };
}
