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
  BrainEngineOutput,
  BrainPresentationItem,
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

export type {
  BrainRuntimeDateRangeModel,
  DailyLogContextSnapshotRuntimeModel,
  DailyLogRuntimeModel,
  DomainRuntimeRecord,
  FitmacrosActivityLevel,
  FitmacrosGoal,
  FitmacrosSex,
  FitmacrosTargetSource,
  MacroTargetRuntimeModel,
  MacroTotalsRuntimeModel,
  ProfileRuntimeModel,
  ProgramPhaseRuntimeModel,
  WeightLogRuntimeModel,
} from './domain/domainRuntime.contract';

export * from './domain/domainRuntime';

export {
  CLIENT_ENVIRONMENT_MAP,
  SERVER_ONLY_ENVIRONMENT_KEYS,
  getExpoLegacyEnvironment,
  mapExpoPublicEnvironment,
  readExpoPublicEnvironment,
} from './config/clientEnvironment';
export type {
  ClientEnvironment,
  ExpoPublicEnvironmentKey,
  LegacyClientEnvironmentKey,
} from './config/clientEnvironment';
