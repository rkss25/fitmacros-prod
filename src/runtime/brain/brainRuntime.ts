import {
  analyzeInsightsSurface,
  analyzeTodaySurface,
  runCoreEngine,
  runProjectionGuidanceEngine,
} from '@/core/engine/publicRuntime';
import { createBrainRuntimeStateSnapshot } from '../state/brainRuntimeState';
import type { BrainRuntimeStateInput } from '../state/brainRuntimeState.contract';
import type {
  BrainEngineInput,
  BrainEngineOutput,
  BrainPresentationItem,
  BrainRuntimeContractLayer,
  BrainRuntimeOutput,
  InsightsSurfaceRuntimeInput,
  ProjectionGuidanceRuntimeInput,
  TodaySurfaceRuntimeInput,
  UniversalBrainRuntime,
} from './brainRuntime.contract';

const runProjectionGuidanceEngineCompat = runProjectionGuidanceEngine as unknown as (
  input?: ProjectionGuidanceRuntimeInput
) => BrainEngineOutput;

function buildContractLayer(output: BrainEngineOutput): BrainRuntimeContractLayer {
  const presentation = (output.presentation || {}) as Record<string, unknown>;

  return {
    targets: (output.targets || {}) as Record<string, unknown>,
    progress: (output.progress || {}) as Record<string, unknown>,
    execution: (output.execution || {}) as Record<string, unknown>,
    metabolism: (output.metabolism || {}) as Record<string, unknown>,
    memory: (output.memory || {}) as Record<string, unknown>,
    strategy: (output.strategy || {}) as Record<string, unknown>,
    guidance: (presentation.guidance || {}) as Record<string, unknown>,
    insights: (presentation.smartInsights || []) as BrainPresentationItem[],
    status: (output.status || {}) as Record<string, unknown>,
    context: (output.context || {}) as Record<string, unknown>,
  };
}

export function runUniversalBrainEngine(input: BrainEngineInput = {}): BrainEngineOutput {
  return runCoreEngine(input) as BrainEngineOutput;
}

export function buildUniversalBrainOutput(
  input: BrainRuntimeStateInput = {}
): BrainRuntimeOutput {
  const snapshot = createBrainRuntimeStateSnapshot(input);
  const rawOutput = runUniversalBrainEngine(snapshot);

  return {
    ...rawOutput,
    contract: buildContractLayer(rawOutput),
  };
}

export const buildSelectedCoreEngineOutput = buildUniversalBrainOutput;

export function runUniversalProjectionGuidance(
  input: ProjectionGuidanceRuntimeInput = {}
): BrainEngineOutput {
  return runProjectionGuidanceEngineCompat(input);
}

export function analyzeUniversalTodaySurface(
  input: TodaySurfaceRuntimeInput = {}
): BrainPresentationItem[] {
  return analyzeTodaySurface(input) as BrainPresentationItem[];
}

export function analyzeUniversalInsightsSurface(
  input: InsightsSurfaceRuntimeInput = {}
): BrainPresentationItem[] {
  return analyzeInsightsSurface(input) as BrainPresentationItem[];
}

export const universalBrainRuntime: UniversalBrainRuntime = Object.freeze({
  runEngine: runUniversalBrainEngine,
  buildOutput: buildUniversalBrainOutput,
  runProjectionGuidance: runUniversalProjectionGuidance,
  analyzeToday: analyzeUniversalTodaySurface,
  analyzeInsights: analyzeUniversalInsightsSurface,
});
