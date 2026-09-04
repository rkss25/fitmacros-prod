import { describe, expect, it } from 'vitest';
import { createBrainRuntimeStateSnapshot } from './brainRuntimeState';

describe('brain runtime state contract', () => {
  it('builds the same bounded engine input shape without browser or provider state', () => {
    const dailyLogs = [{ id: '2026-09-04', totals: { kcal: 1800 } }];
    const targetState = { active: { kcal: 2000, proteinG: 150, carbsG: 220, fatG: 60 } };

    const snapshot = createBrainRuntimeStateSnapshot({
      profile: { currentWeightKg: 80 },
      targetState,
      dailyLogs,
      todayKey: '2026-09-04',
    });

    expect(snapshot).toMatchObject({
      profile: { currentWeightKg: 80 },
      activeTarget: targetState.active,
      dateRange: {
        startDate: '2026-09-04',
        endDate: '2026-09-04',
      },
      todayKey: '2026-09-04',
      weightHistory: [],
      programPhases: [],
      activeProgramPhase: null,
      persistedMemory: null,
      previousStrategy: null,
      strategyProgress: {},
    });
    expect(snapshot.dailyLogs).toBe(dailyLogs);
  });

  it('normalizes invalid collection inputs without introducing platform state', () => {
    const snapshot = createBrainRuntimeStateSnapshot({
      dailyLogs: null,
      weightHistory: null,
      programPhases: null,
      strategyProgress: null,
      todayKey: '2026-09-04',
    });

    expect(snapshot.dailyLogs).toEqual([]);
    expect(snapshot.weightHistory).toEqual([]);
    expect(snapshot.programPhases).toEqual([]);
    expect(snapshot.strategyProgress).toEqual({});
  });
});
