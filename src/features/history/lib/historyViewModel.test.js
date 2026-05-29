import { describe, expect, it, vi } from 'vitest';

import * as enginePublic from '../../../core/engine/indexPublic';
import {
  buildEmptyHistoryAdjustmentDraft,
  normalizeHistoryAdjustmentDraft,
  buildHistoryInsightsModel,
  buildHistoryExpandedBaseTotals,
  buildHistoryAdjustmentDraftModel,
  getHistoryRecommendedCalories,
} from './historyViewModel';

describe('historyViewModel', () => {
  it('builds an empty adjustment draft', () => {
    expect(buildEmptyHistoryAdjustmentDraft()).toEqual({
      proteinG: '',
      carbsG: '',
      fatG: '',
      kcal: '',
    });
  });

  it('normalizes adjustment draft values', () => {
    expect(
      normalizeHistoryAdjustmentDraft({
        kcal: '500',
        proteinG: '30',
        carbsG: '40',
        fatG: '10',
      })
    ).toEqual({
      kcal: 500,
      proteinG: 30,
      carbsG: 40,
      fatG: 10,
    });
  });


  it('delegates history insights building to the shared surface presentation boundary', () => {
    const spy = vi.spyOn(enginePublic, 'buildHistorySurfacePresentation');
    const input = {
      historyDays: [{ dayId: '2026-04-01', totals: { kcal: 2000 }, entryCount: 3 }],
      activeTarget: { kcal: 2100 },
      range: { startDate: '2026-04-01', endDate: '2026-04-01' },
    };

    buildHistoryInsightsModel(input);

    expect(spy).toHaveBeenCalledWith(input);
    spy.mockRestore();
  });

  it('delegates history base totals expansion to the public engine boundary', () => {
    const spy = vi.spyOn(enginePublic, 'buildEngineHistoryBaseTotals');
    const entries = [{ kcal: 250, proteinG: 20, carbsG: 10, fatG: 5 }];

    buildHistoryExpandedBaseTotals(entries);

    expect(spy).toHaveBeenCalledWith({ entries });
    spy.mockRestore();
  });

  it('delegates history adjustment draft building to the public engine boundary', () => {
    const spy = vi.spyOn(enginePublic, 'buildEngineHistoryAdjustmentDraft');
    const input = {
      targetTotals: { kcal: 2200, proteinG: 160, carbsG: 210, fatG: 70 },
      baseTotals: { kcal: 1800, proteinG: 130, carbsG: 160, fatG: 55 },
    };

    buildHistoryAdjustmentDraftModel(input);

    expect(spy).toHaveBeenCalledWith(input);
    spy.mockRestore();
  });

  it('delegates recommended calorie derivation to the public engine boundary', () => {
    const spy = vi.spyOn(enginePublic, 'getEngineHistoryRecommendedCalories');
    const form = { proteinG: '30', carbsG: '40', fatG: '10' };

    getHistoryRecommendedCalories(form);

    expect(spy).toHaveBeenCalledWith(form);
    spy.mockRestore();
  });

  it('builds history insights from engine behavior', () => {
    const result = buildHistoryInsightsModel({
      historyDays: [
        { dayId: '2026-04-01', totals: { kcal: 2000, proteinG: 150, carbsG: 180, fatG: 60 }, entryCount: 3 },
        { dayId: '2026-04-02', totals: { kcal: 2200, proteinG: 160, carbsG: 200, fatG: 70 }, entryCount: 4 },
      ],
      activeTarget: { kcal: 2100, proteinG: 155, carbsG: 190, fatG: 65 },
    });

    expect(result.totalCalories).toBe(4200);
    expect(result.averageCalories).toBe(2100);
    expect(result.loggedDayCount).toBe(2);
    expect(result.consistency).toBe(95);
    expect(result.adherence).toBe(96);
  });

  it('builds expanded base totals from meal entries', () => {
    const result = buildHistoryExpandedBaseTotals([
      { kcal: 250, proteinG: 20, carbsG: 10, fatG: 5 },
      { kcal: 350, proteinG: 25, carbsG: 20, fatG: 10 },
    ]);

    expect(result).toEqual({
      kcal: 600,
      proteinG: 45,
      carbsG: 30,
      fatG: 15,
    });
  });

  it('builds adjustment draft model from target totals', () => {
    const result = buildHistoryAdjustmentDraftModel({
      targetTotals: { kcal: 2200, proteinG: 160, carbsG: 210, fatG: 70 },
      baseTotals: { kcal: 1800, proteinG: 130, carbsG: 160, fatG: 55 },
    });

    expect(result).toEqual({
      kcal: '2200',
      proteinG: '160',
      carbsG: '210',
      fatG: '70',
    });
  });

  it('computes recommended calories from macros', () => {
    expect(
      getHistoryRecommendedCalories({ proteinG: '30', carbsG: '40', fatG: '10' })
    ).toBe(370);
  });
});
