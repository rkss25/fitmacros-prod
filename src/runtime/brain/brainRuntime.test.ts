import { describe, expect, it } from 'vitest';
import { runCoreEngine } from '@/core/engine/publicRuntime';
import { brainScenarioCatalog } from '@/core/engine/scenarios/brainScenarioFixtures';
import {
  analyzeUniversalInsightsSurface,
  analyzeUniversalTodaySurface,
  buildUniversalBrainOutput,
  runUniversalBrainEngine,
} from './brainRuntime';

function resolveInput(input: unknown, context: Record<string, unknown> = {}) {
  return typeof input === 'function'
    ? (input as (context: Record<string, unknown>) => Record<string, unknown>)(context)
    : input;
}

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

  it('matches the canonical engine for every named Brain scenario engine step', () => {
    for (const scenario of brainScenarioCatalog) {
      const canonicalOutputs: Record<string, unknown>[] = [];
      const runtimeOutputs: Record<string, unknown>[] = [];
      const steps = Array.isArray(scenario.engineSteps) && scenario.engineSteps.length
        ? scenario.engineSteps
        : scenario.engineInput
          ? [scenario.engineInput]
          : [];

      for (const step of steps) {
        const resolvedInput = resolveInput(step, {
          scenario,
          engineOutputs: canonicalOutputs,
          lastEngineOutput: canonicalOutputs.at(-1) || null,
        }) as Record<string, unknown>;
        const canonicalOutput = runCoreEngine(resolvedInput);
        const runtimeOutput = runUniversalBrainEngine(resolvedInput);

        expect(runtimeOutput, scenario.scenarioId).toEqual(canonicalOutput);
        canonicalOutputs.push(canonicalOutput);
        runtimeOutputs.push(runtimeOutput);
      }

      expect(runtimeOutputs, scenario.scenarioId).toEqual(canonicalOutputs);
    }
  });

  it('keeps Today and Insights analysis behind the same public engine surface', () => {
    expect(analyzeUniversalTodaySurface({})).toEqual([
      expect.objectContaining({ id: 'today-guidance-empty' }),
    ]);
    expect(analyzeUniversalInsightsSurface({})).toEqual([]);
  });
});
