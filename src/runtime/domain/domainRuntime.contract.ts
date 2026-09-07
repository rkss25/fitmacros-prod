export type DomainRuntimeRecord = Record<string, unknown>;

export type FitmacrosGoal = 'cut' | 'maintain' | 'gain';
export type FitmacrosSex = 'male' | 'female';
export type FitmacrosActivityLevel =
  | 'sedentary'
  | 'light'
  | 'moderate'
  | 'active'
  | 'very_active';
export type FitmacrosTargetSource =
  | 'engine_recommended'
  | 'user_override'
  | 'legacy_unspecified';

export type MacroTotalsRuntimeModel = DomainRuntimeRecord & {
  kcal?: number | null;
  proteinG?: number | null;
  carbsG?: number | null;
  fatG?: number | null;
};

export type ProfileRuntimeModel = DomainRuntimeRecord & {
  preferredName?: string;
  displayName?: string;
  name?: string;
  dateOfBirth?: string;
  age?: number;
  sex?: FitmacrosSex | string;
  heightCm?: number;
  currentWeightKg?: number;
  targetWeightKg?: number;
  weightKg?: number;
  goalWeightKg?: number;
  currentKg?: number;
  targetKg?: number;
  activityLevel?: FitmacrosActivityLevel | string;
  goal?: FitmacrosGoal | string;
};

export type MacroTargetRuntimeModel = MacroTotalsRuntimeModel & {
  id?: string;
  targetId?: string;
  goal?: FitmacrosGoal | string;
  source?: FitmacrosTargetSource | string | null;
  currentWeightKg?: number;
  targetWeightKg?: number;
  effectiveFromDayKey?: string;
  effectiveDate?: string | null;
};

export type BrainRuntimeDateRangeModel = DomainRuntimeRecord & {
  startDate?: string;
  endDate?: string;
  requestedStartDate?: string;
  requestedEndDate?: string;
};

export type DailyLogContextSnapshotRuntimeModel = DomainRuntimeRecord & {
  targetSnapshot?: MacroTargetRuntimeModel | null;
  physiologySnapshot?: DomainRuntimeRecord | null;
};

export type DailyLogRuntimeModel = DomainRuntimeRecord & {
  id?: string;
  dayId?: string;
  date?: string;
  entryCount?: number;
  totals?: MacroTotalsRuntimeModel;
  entries?: DomainRuntimeRecord[];
  contextSnapshot?: DailyLogContextSnapshotRuntimeModel | null;
};

export type WeightLogRuntimeModel = DomainRuntimeRecord & {
  id?: string;
  dayId?: string;
  date?: string;
  weightKg?: number;
  weight?: number;
  currentWeightKg?: number;
  source?: string;
  note?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
};

export type ProgramPhaseRuntimeModel = DomainRuntimeRecord & {
  id?: string;
  phaseId?: string;
  phaseType?: string;
  type?: string;
  goal?: FitmacrosGoal | string;
  status?: string;
  startDayKey?: string;
  startDate?: string;
  effectiveFromDayKey?: string;
  endDayKey?: string;
  endDate?: string;
  targetWeightKg?: number;
  targetRateKgPerWeek?: number;
  calorieStrategy?: string;
  notes?: string;
  targetId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
};
