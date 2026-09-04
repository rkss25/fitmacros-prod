import { describe, expect, it } from 'vitest';

import { runUniversalBrainEngine } from '../../../runtime/brain/brainRuntime';
import { runCoreEngine } from '../publicRuntime';
import { brainScenarioCatalog } from './brainScenarioFixtures';

function resolveInput(input: unknown, context: Record<string, unknown> = {}) {
  return typeof input === 'function'
    ? (input as (context: Record<string, unknown>) => Record<string, unknown>)(context)
    : input;
}

describe('universal Brain runtime scenario parity', () => {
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
});
