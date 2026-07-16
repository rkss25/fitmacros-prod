import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./dailyLogStore.selectors', () => ({
  useHistoryDays: () => [],
}));

vi.mock('./profileStore.selectors', () => ({
  useSavedProfile: () => ({}),
}));

vi.mock('./targetStore.selectors', () => ({
  useEngineTargetState: () => ({ active: null }),
}));

import { buildSelectedCoreEngineOutput } from './coreEngine.selectors';
import { buildSelectedCoreEngineInsights } from './coreEngine.presentation';

describe('coreEngine.selectors', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('extracts smart insights from full engine output safely', () => {
    expect(
      buildSelectedCoreEngineInsights({
        presentation: {
          smartInsights: [{ id: 'one', title: 'Test', description: 'Test' }],
        },
      })
    ).toEqual([{ id: 'one', title: 'Test', description: 'Test' }]);
    expect(buildSelectedCoreEngineInsights(null)).toEqual([]);
  });


  it('keeps persisted active target as the runtime input source', () => {
    const activeTarget = { kcal: 2150, proteinG: 170, carbsG: 205, fatG: 65 };

    const result = buildSelectedCoreEngineOutput({
      profile: {
        sex: 'male',
        currentWeightKg: 82,
        heightCm: 181,
        age: 33,
        activityLevel: 'moderate',
        goal: 'cut',
      },
      targetState: {
        active: activeTarget,
        recommended: { kcal: 2400, proteinG: 150, carbsG: 260, fatG: 80 },
      },
      dailyLogs: [],
      todayKey: '2026-03-21',
    });

    expect(result.targets.active).toMatchObject(activeTarget);
    expect(result.targets.active.kcal).not.toBe(result.targets.recommended.kcal);
  });

  it('builds full engine output from selected store-like inputs', () => {
    const result = buildSelectedCoreEngineOutput({
      profile: { sex: 'male', currentWeightKg: 80, heightCm: 180, age: 30, activityLevel: 'moderate', goal: 'cut' },
      targetState: { active: { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70 } },
      dailyLogs: [
        { dayId: '2026-03-20', entryCount: 3, totals: { kcal: 2100, proteinG: 150, carbsG: 200, fatG: 65 } },
        { dayId: '2026-03-21', entryCount: 4, totals: { kcal: 2200, proteinG: 160, carbsG: 210, fatG: 70 } },
      ],
      dateRange: { startDate: '2026-03-20', endDate: '2026-03-21' },
      todayKey: '2026-03-21',
      weightHistory: [
        { dayId: '2026-03-08', weightKg: 80 },
        { dayId: '2026-03-09', weightKg: 79.8 },
        { dayId: '2026-03-10', weightKg: 79.7 },
        { dayId: '2026-03-11', weightKg: 79.6 },
        { dayId: '2026-03-12', weightKg: 79.5 },
        { dayId: '2026-03-13', weightKg: 79.4 },
        { dayId: '2026-03-14', weightKg: 79.3 },
        { dayId: '2026-03-15', weightKg: 79.2 },
        { dayId: '2026-03-16', weightKg: 79.1 },
        { dayId: '2026-03-17', weightKg: 79.0 },
        { dayId: '2026-03-18', weightKg: 78.9 },
        { dayId: '2026-03-19', weightKg: 78.8 },
        { dayId: '2026-03-20', weightKg: 78.7 },
        { dayId: '2026-03-21', weightKg: 78.6 },
      ],
    });

    expect(result.targets.active.kcal).toBe(2200);
    expect(result.behavior.loggingCoverage.score).toBeGreaterThanOrEqual(0);
    expect(result.progress.weightTrend).toBeTruthy();
    expect(result.contract.metabolism).toBe(result.metabolism);
    expect(result.contract.memory).toBe(result.memory);
    expect(result.metabolism).toMatchObject({
      canOverrideFormulaTdee: false,
      canTriggerTargetChangeAlone: false,
    });
    expect(result.memory).toMatchObject({
      recomputable: true,
      canTriggerTargetChangeAlone: false,
    });
    expect(Array.isArray(result.presentation.smartInsights)).toBe(true);
  });
});
