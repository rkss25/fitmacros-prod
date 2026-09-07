import type {
  DailyLogRuntimeModel,
  MacroTargetRuntimeModel,
  ProfileRuntimeModel,
  ProgramPhaseRuntimeModel,
  WeightLogRuntimeModel,
} from '../domain/domainRuntime.contract';
import type {
  BrainRuntimeDateRange,
  BrainRuntimeRecord,
  BrainRuntimeStateInput,
} from '../state/brainRuntimeState.contract';

export type BrainEngineInput = {
  profile?: ProfileRuntimeModel;
  activeTarget?: MacroTargetRuntimeModel | null;
  dailyLogs?: DailyLogRuntimeModel[];
  dateRange?: BrainRuntimeDateRange | null;
  todayKey?: string;
  weightHistory?: WeightLogRuntimeModel[];
  programPhases?: ProgramPhaseRuntimeModel[];
  activeProgramPhase?: ProgramPhaseRuntimeModel | null;
  persistedMemory?: BrainRuntimeRecord | null;
  previousStrategy?: BrainRuntimeRecord | null;
  strategyProgress?: BrainRuntimeRecord;
};

export type BrainPresentationItem = BrainRuntimeRecord & {
  id?: string;
  title?: string;
  body?: string;
  text?: string;
  tone?: string;
};

export type BrainEngineOutput = BrainRuntimeRecord & {
  engineVersion: string;
  physiology: BrainRuntimeRecord;
  targets: BrainRuntimeRecord;
  context: BrainRuntimeRecord;
  behavior: BrainRuntimeRecord;
  execution: BrainRuntimeRecord;
  metabolism: BrainRuntimeRecord;
  memory: BrainRuntimeRecord;
  projection: BrainRuntimeRecord | null;
  programPhase: BrainRuntimeRecord;
  progress: BrainRuntimeRecord;
  adaptive: BrainRuntimeRecord;
  recommendations: BrainRuntimeRecord | null;
  strategy: BrainRuntimeRecord;
  coachingReadiness: BrainRuntimeRecord;
  presentation: BrainRuntimeRecord;
};

export type BrainRuntimeContractLayer = {
  targets: BrainRuntimeRecord;
  progress: BrainRuntimeRecord;
  execution: BrainRuntimeRecord;
  metabolism: BrainRuntimeRecord;
  memory: BrainRuntimeRecord;
  strategy: BrainRuntimeRecord;
  guidance: BrainRuntimeRecord;
  insights: BrainPresentationItem[];
  status: BrainRuntimeRecord;
  context: BrainRuntimeRecord;
};

export type BrainRuntimeOutput = BrainEngineOutput & {
  contract: BrainRuntimeContractLayer;
};

export type ProjectionGuidanceRuntimeInput = {
  scenario?: BrainRuntimeRecord;
  savedProfile?: ProfileRuntimeModel;
  historyDays?: DailyLogRuntimeModel[];
  todayKey?: string;
};

export type TodaySurfaceRuntimeInput = BrainRuntimeRecord;
export type InsightsSurfaceRuntimeInput = BrainRuntimeRecord;

export type UniversalBrainRuntime = Readonly<{
  runEngine: (input?: BrainEngineInput) => BrainEngineOutput;
  buildOutput: (input?: BrainRuntimeStateInput) => BrainRuntimeOutput;
  runProjectionGuidance: (input?: ProjectionGuidanceRuntimeInput) => BrainEngineOutput;
  analyzeToday: (input?: TodaySurfaceRuntimeInput) => BrainPresentationItem[];
  analyzeInsights: (input?: InsightsSurfaceRuntimeInput) => BrainPresentationItem[];
}>;
