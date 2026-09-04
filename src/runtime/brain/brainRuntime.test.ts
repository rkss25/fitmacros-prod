import { describe, expect, it } from 'vitest';
import { runCoreEngine } from '@/core/engine/publicRuntime';
import {
  analyzeUniversalInsightsSurface,
  analyzeUniversalTodaySurface,
  buildUniversalBrainOutput,
  runUniversalBrainEngine,
} from './brainRuntime';

describe('universal Brain runtime', () => {
  it('preserves canonical core-engine output through the state compatibility boundary', () => {
    const runtimeOutput = buildUniversalBrainOutput({
      profile: {
        dateOfBirth: '1990-01-01',
        sex: 'male',
        heightCm: 180,
        currentWeightKg: 90,
        targetWeightKg: 78,
        activityLevel: 'moderate',
        goal: 'cut',
      },
      targetState: {
        active: {
          kcal: 2100,
          proteinG: 170,
          carbsG: 210,
          fatG: 65,
          goal: 'cut',
          source: 'user_override',
          effectiveDate: '2026-09-04',
        },
      },
      dailyLogs: [],
      todayKey: '2026-09-04',
      weightHistory: [],
    });

    const canonicalOutput = runCoreEngine({
      profile: {
        dateOfBirth: '1990-01-01',
        sex: 'male',
        heightCm: 180,
        currentWeightKg: 90,
        targetWeightKg: 78,
        activityLevel: 'moderate',
        goal: 'cut',
      },
      activeTarget: {
        kcal: 2100,
        proteinG: 170,
        carbsG: 210,
        fatG: 65,
        goal: 'cut',
        source: 'user_override',
        effectiveDate: '2026-09-04',
      },
      dailyLogs: [],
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

    const { contract, ...runtimeCanonicalOutput } = runtimeOutput;
    expect(runtimeCanonicalOutput).toEqual(canonicalOutput);
    expect(contract.targets).toEqual(canonicalOutput.targets);
    expect(contract.execution).toEqual(canonicalOutput.execution);
    expect(contract.metabolism).toEqual(canonicalOutput.metabolism);
    expect(contract.memory).toEqual(canonicalOutput.memory);
    expect(contract.strategy).toEqual(canonicalOutput.strategy);
  });

  it('keeps Today and Insights analysis behind the same public engine surface', () => {
    expect(analyzeUniversalTodaySurface({})).toEqual([
      expect.objectContaining({ id: 'today-guidance-empty' }),
    ]);
    expect(analyzeUniversalInsightsSurface({})).toEqual([]);
  });
});
