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
      { id: 'calorie-trend-chart', chartType: 'line', data: [] },
      { id: 'protein-trend-chart', chartType: 'line', data: [] },
      {
        id: 'macro-split-chart',
        chartType: 'donut',
        data: [
          { id: 'protein', value: 160 },
          { id: 'carbs', value: 180 },
          { id: 'fat', value: 60 },
        ],
      },
      { id: 'logging-trend-chart', chartType: 'line', data: [] },
    ]);

    try {
      const cards = buildInsightsTrendCards({ historyDays, activeTarget, range });

      expect(cards[0]?.color).toBe('var(--calories-widget-accent, #f59e0b)');
      expect(cards[1]?.color).toBe('var(--macro-protein)');
      expect(cards[2]?.data).toEqual([
        { id: 'protein', value: 160, color: 'var(--macro-protein)' },
        { id: 'carbs', value: 180, color: 'var(--macro-carbs)' },
        { id: 'fat', value: 60, color: 'var(--macro-fat)' },
      ]);
      expect(cards[3]?.color).toBe('var(--success, #16a34a)');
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

  it('builds trend cards with chart-ready series and macro split data', () => {
    const cards = buildInsightsTrendCards({
      historyDays,
      activeTarget,
      range,
    });

    expect(cards).toHaveLength(4);

    expect(cards[0]).toMatchObject({
      id: 'calorie-trend-chart',
      chartType: 'line',
    });

    expect(cards[1]).toMatchObject({
      id: 'protein-trend-chart',
      chartType: 'line',
    });

    expect(cards[2]).toMatchObject({
      id: 'macro-split-chart',
      chartType: 'donut',
    });

    expect(cards[3]).toMatchObject({
      id: 'logging-trend-chart',
      chartType: 'line',
    });

    expect(cards[0].data).toHaveLength(7);
    expect(cards[1].data).toHaveLength(7);
    expect(cards[2].data).toHaveLength(3);
    expect(cards[3].data).toHaveLength(7);
  });
});
