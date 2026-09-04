export {
  analyzeUniversalInsightsSurface,
  analyzeUniversalTodaySurface,
  buildSelectedCoreEngineOutput,
  buildUniversalBrainOutput,
  runUniversalBrainEngine,
  runUniversalProjectionGuidance,
  universalBrainRuntime,
} from './brain/brainRuntime';

export type {
  BrainEngineInput,
  BrainRuntimeContractLayer,
  BrainRuntimeOutput,
  InsightsSurfaceRuntimeInput,
  ProjectionGuidanceRuntimeInput,
  TodaySurfaceRuntimeInput,
  UniversalBrainRuntime,
} from './brain/brainRuntime.contract';

export {
  createBrainRuntimeStateSnapshot,
} from './state/brainRuntimeState';

export type {
  BrainRuntimeDateRange,
  BrainRuntimeRecord,
  BrainRuntimeStateInput,
  BrainRuntimeStateSnapshot,
  BrainRuntimeTargetState,
} from './state/brainRuntimeState.contract';

export * from './domain/domainRuntime';
