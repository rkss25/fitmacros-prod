import { describe, expect, it } from 'vitest';
import { buildEngineExecutionState } from './executionState.js';
import { buildExecutionReliability } from './executionReliability.js';

const activeTarget = {
  kcal: 2000,
  proteinG: 160,
  carbsG: 210,
  fatG: 62,
  goal: 'cut',
};

function buildLoggedDay(dayId, totals) {
  return {
    dayId,
    entryCount: 3,
    totals,
  };
}

describe('engine execution state', () => {
  it('separates planned targets from actual logged intake', () => {
    const execution = buildEngineExecutionState({
      dailyLogs: [
        buildLoggedDay('2026-04-01', { kcal: 2100, proteinG: 150, carbsG: 250, fatG: 60 }),
        buildLoggedDay('2026-04-02', { kcal: 2300, proteinG: 170, carbsG: 260, fatG: 70 }),
        buildLoggedDay('2026-04-03', { kcal: 1900, proteinG: 160, carbsG: 190, fatG: 58 }),
        buildLoggedDay('2026-04-04', { kcal: 2200, proteinG: 165, carbsG: 240, fatG: 66 }),
        buildLoggedDay('2026-04-05', { kcal: 2050, proteinG: 158, carbsG: 220, fatG: 61 }),
        buildLoggedDay('2026-04-06', { kcal: 2150, proteinG: 162, carbsG: 230, fatG: 64 }),
        buildLoggedDay('2026-04-07', { kcal: 2250, proteinG: 168, carbsG: 250, fatG: 68 }),
      ],
      dateRange: { startDate: '2026-04-01', endDate: '2026-04-07' },
      todayKey: '2026-04-07',
      activeTarget,
    });

    expect(execution.planned.averageTargetKcal).toBe(2000);
    expect(execution.actual.averageLoggedKcal).toBe(2136);
    expect(execution.deltas.kcalVsTarget).toBe(136);
    expect(execution.reliability).toMatchObject({
      loggingCoverage: 100,
      loggedDays: 7,
      canUseActualIntake: true,
      canJudgeExecution: true,
    });
  });

  it('uses logged days for actual averages and does not treat unlogged days as zero intake', () => {
    const execution = buildEngineExecutionState({
      dailyLogs: [
        buildLoggedDay('2026-04-01', { kcal: 2100, proteinG: 150, carbsG: 250, fatG: 60 }),
        buildLoggedDay('2026-04-03', { kcal: 1900, proteinG: 160, carbsG: 190, fatG: 58 }),
      ],
      dateRange: { startDate: '2026-04-01', endDate: '2026-04-04' },
      todayKey: '2026-04-04',
      activeTarget,
    });

    expect(execution.range.totalDays).toBe(4);
    expect(execution.actual.averageLoggedKcal).toBe(2000);
    expect(execution.actual.loggedDays).toBe(2);
    expect(execution.reliability.canUseActualIntake).toBe(false);
    expect(execution.reliability.reasons).toContain('insufficient_logged_days');
  });

  it('falls back to the active target when no logged-day targets can be resolved', () => {
    const execution = buildEngineExecutionState({
      dailyLogs: [],
      dateRange: { startDate: '2026-04-01', endDate: '2026-04-03' },
      todayKey: '2026-04-03',
      activeTarget,
    });

    expect(execution.planned).toMatchObject({
      averageTargetKcal: 2000,
      averageProteinG: 160,
      source: 'daily_context_targets',
    });
    expect(execution.actual.averageLoggedKcal).toBe(null);
    expect(execution.deltas.kcalVsTarget).toBe(null);
    expect(execution.reliability.confidence).toBe('none');
  });

  it('classifies sufficient and weak execution reliability deterministically', () => {
    expect(buildExecutionReliability({ loggingCoverage: 86, loggedDays: 14, totalDays: 14 })).toMatchObject({
      confidence: 'high',
      canUseActualIntake: true,
    });
    expect(buildExecutionReliability({ loggingCoverage: 25, loggedDays: 2, totalDays: 8 })).toMatchObject({
      confidence: 'very_low',
      canUseActualIntake: false,
      canJudgeExecution: false,
    });
  });
});
