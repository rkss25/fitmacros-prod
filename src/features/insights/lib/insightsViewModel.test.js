import { describe, expect, it, vi } from 'vitest';
import * as enginePublic from '../../../core/engine/indexPublic';
import {
  buildInsightsHighlightCards,
  buildInsightsTrendCards,
} from './insightsViewModel';

describe('insightsViewModel', () => {
  const range = {
    startDate: '2026-04-01',
    endDate: '2026-04-07',
  };

  const activeTarget = {
    kcal: 1800,
    proteinG: 160,
    carbsG: 180,
    fatG: 60,
  };

  const historyDays = [
    {
      dayId: '2026-04-01',
      totals: { kcal: 1820, proteinG: 165, carbsG: 170, fatG: 55 },
      entryCount: 3,
    },
    {
      dayId: '2026-04-02',
      totals: { kcal: 1775, proteinG: 158, carbsG: 150, fatG: 60 },
      entryCount: 2,
    },
    {
      dayId: '2026-04-04',
      totals: { kcal: 1900, proteinG: 172, carbsG: 180, fatG: 58 },
      entryCount: 4,
    },
  ];

  it('delegates highlight card building to the public engine boundary', () => {
    const spy = vi.spyOn(enginePublic, 'buildEngineInsightsHighlightCards');
    const input = { historyDays, activeTarget, range };

    buildInsightsHighlightCards(input);

    expect(spy).toHaveBeenCalledWith(input);
    spy.mockRestore();
  });

  it('decorates engine trend cards with UI chart colors only', () => {
    const spy = vi.spyOn(enginePublic, 'buildEngineInsightsTrendCards').mockReturnValue([
      { id: 'calorie-trend-chart', chartType: 'calorie-trend', data: [], footerItems: [] },
      {
        id: 'macro-intake-trend-chart',
        chartType: 'macro-intake-trend',
        data: [],
        footerItems: [
          { key: 'protein', colorKey: 'protein' },
          { key: 'carbs', colorKey: 'carbs' },
          { key: 'fat', colorKey: 'fat' },
        ],
      },
      {
        id: 'weight-analysis-chart',
        chartType: 'weight-analysis-trend',
        data: [],
        footerItems: [
          { key: 'balance', colorKey: 'balance' },
          { key: 'projected', colorKey: 'projected' },
          { key: 'status', colorKey: 'status' },
        ],
      },
    ]);

    try {
      const cards = buildInsightsTrendCards({ historyDays, activeTarget, range });

      expect(cards[0]?.color).toBe('var(--macro-kcal)');
      expect(cards[1]?.footerItems).toMatchObject([
        { key: 'protein', dotColor: 'var(--macro-protein)' },
        { key: 'carbs', dotColor: 'var(--macro-carbs)' },
        { key: 'fat', dotColor: 'var(--macro-fat)' },
      ]);
      expect(cards[2]?.footerItems).toMatchObject([
        { key: 'balance', dotColor: 'var(--accent)' },
        { key: 'projected', dotColor: 'var(--macro-kcal)' },
        { key: 'status', dotColor: 'var(--text-muted)' },
      ]);
    } finally {
      spy.mockRestore();
    }
  });

  it('builds highlight cards from the selected range only', () => {
    const cards = buildInsightsHighlightCards({
      historyDays,
      activeTarget,
      range,
    });

    expect(cards).toHaveLength(4);
    expect(cards[0]).toMatchObject({
      id: 'calorie-adherence',
      title: 'Calorie Adherence',
    });
    expect(cards[1]).toMatchObject({
      id: 'protein-consistency',
      title: 'Protein Consistency',
    });
    expect(cards[2]).toMatchObject({
      id: 'logging-consistency',
      title: 'Logging Consistency',
    });
    expect(cards[3]).toMatchObject({
      id: 'calorie-trend',
      title: 'Calorie Trend',
    });
  });

  it('builds trend cards with chart-ready series from the engine', () => {
    const cards = buildInsightsTrendCards({
      historyDays,
      activeTarget,
      range,
      physiology: { tdee: 2300 },
    });

    expect(cards).toHaveLength(6);

    expect(cards[0]).toMatchObject({
      id: 'calorie-trend-chart',
      chartType: 'calorie-trend',
    });

    expect(cards[1]).toMatchObject({
      id: 'macro-intake-trend-chart',
      title: 'Macro Trend',
      chartType: 'macro-intake-trend',
    });

    expect(cards[2]).toMatchObject({
      id: 'macro-split-trend-chart',
      title: 'Macro Split Trend',
      chartType: 'macro-split-trend',
    });

    expect(cards[3]).toMatchObject({
      id: 'macro-adherence-chart',
      chartType: 'macro-adherence-trend',
    });

    expect(cards[4]).toMatchObject({
      id: 'consistency-adherence-chart',
      chartType: 'consistency-adherence-trend',
    });

    expect(cards[5]).toMatchObject({
      id: 'weight-analysis-chart',
      title: 'Weight Analysis',
      chartType: 'weight-analysis-trend',
    });

    expect(cards[0].data).toHaveLength(7);
    expect(cards[1].data).toHaveLength(7);
    expect(cards[2].data).toHaveLength(7);
    expect(cards[3].data).toHaveLength(7);
    expect(cards[4].data).toHaveLength(7);
    expect(cards[1].footerItems).toMatchObject([
      { key: 'protein', value: 165, unit: 'g / 160g' },
      { key: 'carbs', value: 167, unit: 'g / 180g' },
      { key: 'fat', value: 58, unit: 'g / 60g' },
    ]);
    expect(cards[5].footerItems).toMatchObject([
      { key: 'balance', value: '-468', unit: 'kcal/day' },
      { key: 'projected', value: '-0.4', unit: 'kg/wk' },
      { key: 'status', value: 'Deficit' },
    ]);
    expect(cards[5].data[0]).toMatchObject({
      value: -480,
      intake: 1820,
      burn: 2300,
      projectedKg: -0.4,
    });
  });
});
