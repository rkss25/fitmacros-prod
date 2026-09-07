import type {
  BrainRuntimeDateRangeModel,
  DailyLogRuntimeModel,
  DomainRuntimeRecord,
  MacroTargetRuntimeModel,
  ProfileRuntimeModel,
  ProgramPhaseRuntimeModel,
  WeightLogRuntimeModel,
} from '../domain/domainRuntime.contract';

export type BrainRuntimeRecord = DomainRuntimeRecord;
export type BrainRuntimeDateRange = BrainRuntimeDateRangeModel;

export type BrainRuntimeTargetState = {
  active?: MacroTargetRuntimeModel | null;
  recommended?: MacroTargetRuntimeModel | null;
  [key: string]: unknown;
};

export type BrainRuntimeStateInput = {
  profile?: ProfileRuntimeModel | null;
  targetState?: BrainRuntimeTargetState | null;
  dailyLogs?: DailyLogRuntimeModel[] | null;
  dateRange?: BrainRuntimeDateRange | null;
  todayKey?: string;
  weightHistory?: WeightLogRuntimeModel[] | null;
  programPhases?: ProgramPhaseRuntimeModel[] | null;
  activeProgramPhase?: ProgramPhaseRuntimeModel | null;
  persistedMemory?: BrainRuntimeRecord | null;
  previousStrategy?: BrainRuntimeRecord | null;
  strategyProgress?: BrainRuntimeRecord | null;
};

export type BrainRuntimeStateSnapshot = {
  profile: ProfileRuntimeModel;
  activeTarget: MacroTargetRuntimeModel | null;
  dailyLogs: DailyLogRuntimeModel[];
  dateRange: BrainRuntimeDateRange;
  todayKey: string;
  weightHistory: WeightLogRuntimeModel[];
  programPhases: ProgramPhaseRuntimeModel[];
  activeProgramPhase: ProgramPhaseRuntimeModel | null;
  persistedMemory: BrainRuntimeRecord | null;
  previousStrategy: BrainRuntimeRecord | null;
  strategyProgress: BrainRuntimeRecord;
};
