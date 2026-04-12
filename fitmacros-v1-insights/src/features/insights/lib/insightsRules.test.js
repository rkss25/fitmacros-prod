import { describe, expect, it } from 'vitest';

import { buildInsightsRules } from './insightsRules';

const range = {
  startDate: '2026-03-01',
  endDate: '2026-03-07',
};

describe('insightsRules', () => {
  it('returns insufficient-data first when too few days are logged', () => {
    const rules = buildInsightsRules({
      range,
      activeTarget: { kcal: 2200, proteinG: 160 },
      historyDays: [
        buildHistoryDay('2026-03-01', { kcal: 2200, proteinG: 160, carbsG: 200, fatG: 70 }),
        buildHistoryDay('2026-03-03', { kcal: 2100, proteinG: 150, carbsG: 195, fatG: 68 }),
      ],
    });

    expect(rules).toEqual([
      expect.objectContaining({
        id: 'insufficient-data',
        tone: 'info',
        priority: 100,
      }),
    ]);
  });

  it('sorts matched rules by priority descending', () => {
    const rules = buildInsightsRules({
      range,
      activeTarget: { kcal: 2200, proteinG: 160 },
      historyDays: [
        buildHistoryDay('2026-03-01', { kcal: 1600, proteinG: 100, carbsG: 160, fatG: 55 }),
        buildHistoryDay('2026-03-02', { kcal: 2800, proteinG: 110, carbsG: 300, fatG: 95 }),
        buildHistoryDay('2026-03-03', { kcal: 1700, proteinG: 90, carbsG: 170, fatG: 58 }),
        buildHistoryDay('2026-03-04', { kcal: 2900, proteinG: 105, carbsG: 310, fatG: 98 }),
        buildHistoryDay('2026-03-05', { kcal: 1500, proteinG: 95, carbsG: 150, fatG: 50 }),
        buildHistoryDay('2026-03-06', { kcal: 3000, proteinG: 100, carbsG: 320, fatG: 100 }),
        buildHistoryDay('2026-03-07', { kcal: 1650, proteinG: 108, carbsG: 165, fatG: 56 }),
      ],
    });

    expect(rules.map((rule) => rule.id)).toEqual([
      'low-protein-adherence',
      'high-calorie-variance',
    ]);
    expect(rules[0].priority).toBeGreaterThan(rules[1].priority);
  });

  it('returns strong-consistency when logging and adherence stay high', () => {
    const rules = buildInsightsRules({
      range,
      activeTarget: { kcal: 2200, proteinG: 160 },
      historyDays: [
        buildHistoryDay('2026-03-01', { kcal: 2200, proteinG: 160, carbsG: 200, fatG: 70 }),
        buildHistoryDay('2026-03-02', { kcal: 2190, proteinG: 162, carbsG: 198, fatG: 69 }),
        buildHistoryDay('2026-03-03', { kcal: 2210, proteinG: 161, carbsG: 202, fatG: 71 }),
        buildHistoryDay('2026-03-04', { kcal: 2185, proteinG: 160, carbsG: 197, fatG: 68 }),
        buildHistoryDay('2026-03-05', { kcal: 2205, proteinG: 163, carbsG: 201, fatG: 70 }),
        buildHistoryDay('2026-03-06', { kcal: 2175, proteinG: 160, carbsG: 196, fatG: 68 }),
        buildHistoryDay('2026-03-07', { kcal: 2215, proteinG: 162, carbsG: 203, fatG: 71 }),
      ],
    });

    expect(rules).toEqual([
      expect.objectContaining({
        id: 'strong-consistency',
        tone: 'positive',
        priority: 70,
      }),
    ]);
  });
});

function buildHistoryDay(dayId, totals) {
  return {
    dayId,
    entryCount: 1,
    totals,
  };
}
