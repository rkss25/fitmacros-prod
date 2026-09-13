import { describe, expect, it } from 'vitest';

import {
  buildInsightsChartPresentationModel,
  buildProjectionChartPresentationModel,
  buildTodayProgressPresentationModel,
} from './chartPresentationModel';

describe('chart presentation model', () => {
  it('builds the calorie chart contract with a target series', () => {
    const model = buildInsightsChartPresentationModel({
      id: 'calorie-trend-chart',
      title: 'Calorie Trend',
      value: '1800 kcal avg',
      chartType: 'calorie-trend',
      targetValue: 2000,
      data: [
        { dayId: '2026-09-01', value: 1800, target: 2000 },
        { dayId: '2026-09-02', value: 1950, target: 2000 },
      ],
    });

    expect(model.domain[0]).toBe(0);
    expect(model.series.map((series) => series.key)).toEqual(['target', 'value']);
    expect(model.series[0].dashed).toBe(true);
    expect(model.accessibilitySummary).toContain('Calorie Trend');
  });

  it('builds stacked macro split series without changing the supplied data', () => {
    const card = {
      chartType: 'macro-split-trend',
      data: [{ protein: 400, carbs: 600, fat: 500 }],
    };
    const model = buildInsightsChartPresentationModel(card);
    expect(model.series.every((series) => series.kind === 'area' && series.stack)).toBe(true);
    expect(card.data[0]).toEqual({ protein: 400, carbs: 600, fat: 500 });
  });

  it('builds the projection contract from the canonical engine chart payload', () => {
    const model = buildProjectionChartPresentationModel({
      chart: {
        yMin: 70,
        yMax: 82,
        points: [
          { week: 0, realisticWeight: 80, adaptiveWeight: 80, sustainableWeight: 80, baselineWeight: 80, targetWeight: 72 },
          { week: 12, realisticWeight: 75, adaptiveWeight: 75, sustainableWeight: 74.5, baselineWeight: 76, targetWeight: 72 },
        ],
      },
      scenario: { planningMode: 'weeks' },
    });
    expect(model.domain).toEqual([70, 82]);
    expect(model.series.map((series) => series.key)).toEqual(['baselineWeight', 'sustainableWeight', 'adaptiveWeight']);
    expect(model.referenceLines[0]).toMatchObject({ value: 72, tone: 'target' });
  });

  it('builds capped visual progress while preserving over-target percentage', () => {
    const [model] = buildTodayProgressPresentationModel([{ key: 'protein', label: 'Protein', current: 180, target: 160, unit: 'g' }]);
    expect(model.progress).toBe(1);
    expect(model.percent).toBe(113);
  });
});
