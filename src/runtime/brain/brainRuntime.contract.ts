import type {
  BrainRuntimeDateRange,
  BrainRuntimeRecord,
  BrainRuntimeStateInput,
} from '../state/brainRuntimeState.contract';

export type BrainEngineInput = {
  profile?: BrainRuntimeRecord;
  activeTarget?: BrainRuntimeRecord | null;
  dailyLogs?: BrainRuntimeRecord[];
  dateRange?: BrainRuntimeDateRange | null;
  todayKey?: string;
  weightHistory?: BrainRuntimeRecord[];
  programPhases?: BrainRuntimeRecord[];
  activeProgramPhase?: BrainRuntimeRecord | null;
  persistedMemory?: BrainRuntimeRecord | null;
  previousStrategy?: BrainRuntimeRecord | null;
  strategyProgress?: BrainRuntimeRecord;
};

export type BrainRuntimeContractLayer = {
  targets: BrainRuntimeRecord;
  progress: BrainRuntimeRecord;
  execution: BrainRuntimeRecord;
  metabolism: BrainRuntimeRecord;
  memory: BrainRuntimeRecord;
  strategy: BrainRuntimeRecord;
  guidance: BrainRuntimeRecord;
  insights: unknown[];
  status: BrainRuntimeRecord;
  context: BrainRuntimeRecord;
};

export type BrainRuntimeOutput = BrainRuntimeRecord & {
  contract: BrainRuntimeContractLayer;
};

export type ProjectionGuidanceRuntimeInput = {
  scenario?: BrainRuntimeRecord;
  savedProfile?: BrainRuntimeRecord;
  historyDays?: BrainRuntimeRecord[];
  todayKey?: string;
};

export type TodaySurfaceRuntimeInput = BrainRuntimeRecord;
export type InsightsSurfaceRuntimeInput = BrainRuntimeRecord;

export type UniversalBrainRuntime = Readonly<{
  runEngine: (input?: BrainEngineInput) => BrainRuntimeRecord;
  buildOutput: (input?: BrainRuntimeStateInput) => BrainRuntimeOutput;
  runProjectionGuidance: (input?: ProjectionGuidanceRuntimeInput) => BrainRuntimeRecord;
  analyzeToday: (input?: TodaySurfaceRuntimeInput) => unknown[];
  analyzeInsights: (input?: InsightsSurfaceRuntimeInput) => unknown[];
}>;
