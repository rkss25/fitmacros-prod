import { describe, expect, it } from 'vitest';
import {
  calculateInsightsAnalytics,
  createInsightsAnalyticsCalculator,
} from './insightsAnalytics';

const target = {
  goal: 'cut',
  kcal: 2100,
  proteinG: 170,
  carbsG: 220,
  fatG: 70,
};

describe('insightsAnalytics', () => {
  it('builds a verdict-led coaching model with charts and report payload', () => {
    const result = calculateInsightsAnalytics({
      historyDays: [
        {
          dayId: '2026-03-01',
          totals: { kcal: 2360, proteinG: 165, carbsG: 195, fatG: 88 },
          entryCount: 3,
        },
        {
          dayId: '2026-03-02',
          totals: { kcal: 2280, proteinG: 158, carbsG: 188, fatG: 82 },
          entryCount: 3,
        },
        {
          dayId: '2026-03-03',
          totals: { kcal: 2220, proteinG: 160, carbsG: 194, fatG: 80 },
          entryCount: 2,
        },
        {
          dayId: '2026-03-04',
          totals: { kcal: 2420, proteinG: 162, carbsG: 190, fatG: 92 },
          entryCount: 4,
        },
        {
          dayId: '2026-03-05',
          totals: { kcal: 2250, proteinG: 154, carbsG: 186, fatG: 84 },
          entryCount: 2,
        },
        {
          dayId: '2026-03-06',
          totals: { kcal: 2510, proteinG: 166, carbsG: 228, fatG: 89 },
          entryCount: 4,
        },
        {
          dayId: '2026-03-07',
          totals: { kcal: 2610, proteinG: 170, carbsG: 240, fatG: 96 },
          entryCount: 4,
        },
      ],
      activeTarget: target,
      selectedPeriodDays: 7,
    });

    expect(result.loggedDays).toBe(7);
    expect(result.heroInsight.verdict).toBeTruthy();
    expect(result.heroInsight.evidence.length).toBeGreaterThanOrEqual(2);
    expect(result.coreStatusCards).toHaveLength(5);
    expect(result.charts.length).toBeGreaterThanOrEqual(4);
    expect(result.reportPayload.keyFindings.length).toBeGreaterThan(0);
    expect(result.diagnoses[0].supportingChartIds.length).toBeGreaterThan(0);
  });

  it('downshifts to logging quality when data confidence is weak', () => {
    const result = calculateInsightsAnalytics({
      historyDays: [
        {
          dayId: '2026-03-01',
          totals: { kcal: 780, proteinG: 0, carbsG: 0, fatG: 22 },
          entryCount: 1,
        },
        {
          dayId: '2026-03-03',
          totals: { kcal: 840, proteinG: 10, carbsG: 12, fatG: 26 },
          entryCount: 1,
        },
      ],
      activeTarget: target,
      selectedPeriodDays: 7,
    });

    expect(result.heroInsight.confidenceLabel).toMatch(/confidence|Provisional/i);
    expect(result.diagnoses.some((item) => item.id === 'logging-quality')).toBe(true);
  });

  it('returns the same memoized object when inputs are unchanged by reference', () => {
    const historyDays = [
      {
        dayId: '2026-03-01',
        totals: { kcal: 2000, proteinG: 150, carbsG: 200, fatG: 60 },
        entryCount: 3,
      },
    ];
    const calculate = createInsightsAnalyticsCalculator();

    const resultA = calculate({
      historyDays,
      activeTarget: target,
      selectedPeriodDays: 7,
    });
    const resultB = calculate({
      historyDays,
      activeTarget: target,
      selectedPeriodDays: 7,
    });

    expect(resultA).toBe(resultB);
  });
});
