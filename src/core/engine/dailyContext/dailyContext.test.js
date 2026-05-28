import { describe, expect, it } from 'vitest';

import {
  buildEngineRangeDaySummary,
  getAverageEngineDayTargetValue,
  getEngineDailyContextCoverage,
  getEngineDayTargetSeriesValue,
  resolveEngineDayContext,
  resolveEngineDayTarget,
  resolveEngineDayTdee,
} from './dailyContext';

describe('engine daily context', () => {
  const fallbackTarget = {
    targetId: 'current-target',
    goal: 'gain',
    kcal: 2600,
    proteinG: 190,
    carbsG: 300,
    fatG: 80,
  };

  const phaseAwareDay = {
    dayId: '2026-05-27',
    entryCount: 3,
    totals: {
      kcal: 1850,
      proteinG: 150,
      carbsG: 180,
      fatG: 55,
    },
    contextSnapshot: {
      targetSnapshot: {
        targetId: 'cut-target',
        goal: 'cut',
        kcal: 1900,
        proteinG: 160,
        carbsG: 180,
        fatG: 60,
        currentWeightKg: 82,
        targetWeightKg: 78,
        effectiveFromDayKey: '2026-05-01',
      },
      physiologySnapshot: {
        bmr: 1700,
        tdee: 2350,
        currentWeightKg: 82,
        activityLevel: 'moderate',
        goal: 'lose',
      },
    },
  };

  it('normalizes a range day while preserving context snapshots', () => {
    const day = buildEngineRangeDaySummary('2026-05-27', phaseAwareDay);

    expect(day).toMatchObject({
      dayId: '2026-05-27',
      entryCount: 3,
      isLogged: true,
      totals: {
        kcal: 1850,
        proteinG: 150,
      },
      contextSnapshot: {
        targetSnapshot: {
          targetId: 'cut-target',
          kcal: 1900,
        },
        physiologySnapshot: {
          tdee: 2350,
        },
      },
    });
  });

  it('prefers the day target snapshot over the current active target', () => {
    expect(resolveEngineDayTarget(phaseAwareDay, fallbackTarget)).toMatchObject({
      targetId: 'cut-target',
      goal: 'cut',
      kcal: 1900,
      proteinG: 160,
    });

    expect(getEngineDayTargetSeriesValue(phaseAwareDay, fallbackTarget, 'kcal')).toBe(1900);
  });

  it('falls back to active target and current TDEE when a day has no snapshot', () => {
    const legacyDay = {
      dayId: '2026-05-28',
      entryCount: 1,
      totals: { kcal: 2500 },
    };

    expect(resolveEngineDayTarget(legacyDay, fallbackTarget)).toMatchObject({
      targetId: 'current-target',
      kcal: 2600,
    });
    expect(resolveEngineDayTdee(legacyDay, 2400)).toBe(2400);
  });

  it('uses day physiology snapshots for weight-analysis TDEE', () => {
    expect(resolveEngineDayTdee(phaseAwareDay, 2400)).toBe(2350);

    expect(resolveEngineDayContext(phaseAwareDay, {
      activeTarget: fallbackTarget,
      fallbackTdee: 2400,
    })).toMatchObject({
      dayId: '2026-05-27',
      tdee: 2350,
      hasTargetSnapshot: true,
      hasPhysiologySnapshot: true,
    });
  });

  it('averages target values across logged day snapshots', () => {
    const days = [
      phaseAwareDay,
      {
        dayId: '2026-05-28',
        entryCount: 1,
        totals: { kcal: 2600 },
        contextSnapshot: {
          targetSnapshot: {
            targetId: 'gain-target',
            goal: 'gain',
            kcal: 2600,
            proteinG: 190,
            carbsG: 300,
            fatG: 80,
            effectiveFromDayKey: '2026-05-28',
          },
        },
      },
    ];

    expect(getAverageEngineDayTargetValue(days, fallbackTarget, 'kcal')).toBe(2250);
    expect(getAverageEngineDayTargetValue(days, fallbackTarget, 'proteinG')).toBe(175);
  });

  it('reports context snapshot coverage for diagnostics', () => {
    const coverage = getEngineDailyContextCoverage([
      phaseAwareDay,
      {
        dayId: '2026-05-28',
        entryCount: 1,
        totals: { kcal: 2600 },
      },
      {
        dayId: '2026-05-29',
        entryCount: 0,
        totals: { kcal: 0 },
      },
    ]);

    expect(coverage).toEqual({
      loggedDayCount: 2,
      targetSnapshotDayCount: 1,
      physiologySnapshotDayCount: 1,
      targetSnapshotCoveragePercent: 50,
      physiologySnapshotCoveragePercent: 50,
    });
  });
});
