export type BrainRuntimeRecord = Record<string, unknown>;

export type BrainRuntimeDateRange = {
  startDate?: string;
  endDate?: string;
  requestedStartDate?: string;
  requestedEndDate?: string;
  [key: string]: unknown;
};

export type BrainRuntimeTargetState = {
  active?: BrainRuntimeRecord | null;
  recommended?: BrainRuntimeRecord | null;
  [key: string]: unknown;
};

export type BrainRuntimeStateInput = {
  profile?: BrainRuntimeRecord | null;
  targetState?: BrainRuntimeTargetState | null;
  dailyLogs?: BrainRuntimeRecord[] | null;
  dateRange?: BrainRuntimeDateRange | null;
  todayKey?: string;
  weightHistory?: BrainRuntimeRecord[] | null;
  programPhases?: BrainRuntimeRecord[] | null;
  activeProgramPhase?: BrainRuntimeRecord | null;
  persistedMemory?: BrainRuntimeRecord | null;
  previousStrategy?: BrainRuntimeRecord | null;
  strategyProgress?: BrainRuntimeRecord | null;
};

export type BrainRuntimeStateSnapshot = {
  profile: BrainRuntimeRecord;
  activeTarget: BrainRuntimeRecord | null;
  dailyLogs: BrainRuntimeRecord[];
  dateRange: BrainRuntimeDateRange;
  todayKey: string;
  weightHistory: BrainRuntimeRecord[];
  programPhases: BrainRuntimeRecord[];
  activeProgramPhase: BrainRuntimeRecord | null;
  persistedMemory: BrainRuntimeRecord | null;
  previousStrategy: BrainRuntimeRecord | null;
  strategyProgress: BrainRuntimeRecord;
};
