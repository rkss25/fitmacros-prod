import { describe, expect, it } from 'vitest';

import { createInitialPreviewState } from '../state/fixtures';
import { buildPreviewFoodDiscoveryViewModel, getPreviewMealCategoryForHour } from './foodViewModel';
import { buildPreviewHistoryViewModel, shiftPreviewHistoryDate } from './historyViewModel';
import { buildPreviewInsightsViewModel } from './insightsViewModel';
import { buildPreviewProjectionViewModel } from './projectionViewModel';

describe('Modernization Preview semantic view models', () => {
  it('keeps Insights semantics deterministic and outside the renderer', () => {
    const state = createInitialPreviewState('main');
    const calories = buildPreviewInsightsViewModel({ profile: state.profile, metric: 'Calories' });
    const weight = buildPreviewInsightsViewModel({ profile: state.profile, metric: 'Weight' });

    expect(calories.overallProgress).toMatchObject({
      score: 84,
      status: 'On track',
      currentWeight: '78.2 kg',
      targetWeight: '72.0 kg',
    });
    expect(calories.trend.series[0]?.values).toEqual([2380, 2210, 2240, 2050, 1860, 1810, 1842]);
    expect(calories.trend.kpis.map((item) => item.label)).toEqual(['Daily avg.', 'Target', 'Avg. difference']);
    expect(weight.trend.kpis).toEqual([
      { label: 'Current', value: '78.2 kg' },
      { label: 'This period', value: '−1.2 kg' },
      { label: 'Avg. rate', value: '−0.3 kg/wk' },
    ]);
  });

  it('keeps Simulator presentation semantics in the projection view model', () => {
    const state = createInitialPreviewState('main');
    const model = buildPreviewProjectionViewModel(state.simulator);

    expect(model.outlook).toMatchObject({
      currentWeight: '78.2 kg',
      projectedWeight: '75.6 kg',
      status: 'Likely to reach goal',
    });
    expect(model.outlook.kpis[1]).toMatchObject({ value: '12 weeks', icon: 'calendar' });
    expect(model.scenarioSummary).toContainEqual({ label: 'Activity', value: 'Moderate' });
    expect(model.influences).toContainEqual({ label: 'Recovery', value: 'Moderate', icon: 'status' });
    expect(model.projection.series.map((series) => series.key)).toEqual(['baseline', 'sustainable', 'adaptive', 'target']);
  });

  it('makes Top Picks deterministic from Preview fixtures while preserving the current scoring rules', () => {
    const state = createInitialPreviewState('main');
    const first = buildPreviewFoodDiscoveryViewModel({
      templates: state.foodTemplates,
      logs: state.foodLogs,
    });
    const second = buildPreviewFoodDiscoveryViewModel({
      templates: state.foodTemplates.map((item) => ({ ...item, autoLogOccurrences: [...item.autoLogOccurrences] })),
      logs: state.foodLogs.map((item) => ({ ...item })),
    });

    expect(first.preferredCategory).toBe('Lunch');
    expect(first.topPicks.map((item) => item.id)).toEqual(second.topPicks.map((item) => item.id));
    expect(first.topPicks.length).toBeLessThanOrEqual(8);
    expect(first.topPicks.every((item) => item.enabled || item.source === 'system')).toBe(true);
    expect(getPreviewMealCategoryForHour(7)).toBe('Breakfast');
    expect(getPreviewMealCategoryForHour(12)).toBe('Lunch');
    expect(getPreviewMealCategoryForHour(16)).toBe('Snack');
    expect(getPreviewMealCategoryForHour(20)).toBe('Dinner');
  });

  it('owns History aggregation, fallbacks, summary math, and date shifting outside the renderer', () => {
    const state = createInitialPreviewState('main');
    const total = buildPreviewHistoryViewModel({
      foodLogs: state.foodLogs,
      adjustmentDate: state.adjustmentDate,
      summaryMode: 'total',
    });
    const average = buildPreviewHistoryViewModel({
      foodLogs: state.foodLogs,
      adjustmentDate: state.adjustmentDate,
      summaryMode: 'average',
    });
    const empty = buildPreviewHistoryViewModel({
      foodLogs: [],
      adjustmentDate: state.adjustmentDate,
      summaryMode: 'total',
    });

    expect(total.dailyData).toHaveLength(20);
    expect(total.dailyData[0]?.dateKey).toBe('2026-09-27');
    expect(empty.dailyData[0]).toMatchObject({
      foods: 8,
      calories: 1842,
      protein: 117,
      carbs: 210,
      fats: 45,
    });
    expect(total.summaryMetrics[0]).toMatchObject({ label: 'Calories', value: 42680, target: 60000, unit: 'kcal' });
    expect(average.summaryMetrics[0]?.value).toBeCloseTo(42680 / 30);
    expect(total.adjustmentLogs.every((log) => log.timestamp.startsWith(state.adjustmentDate))).toBe(true);
    expect(shiftPreviewHistoryDate('2026-09-26', 1)).toBe('2026-09-27');
  });
});
