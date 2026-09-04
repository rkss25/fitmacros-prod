import { getTodayKey } from '@/lib/utils/date';
import type {
  BrainRuntimeDateRange,
  BrainRuntimeRecord,
  BrainRuntimeStateInput,
  BrainRuntimeStateSnapshot,
} from './brainRuntimeState.contract';

function buildFallbackDateRange(todayKey: string): BrainRuntimeDateRange {
  return {
    startDate: todayKey,
    endDate: todayKey,
  };
}

export function createBrainRuntimeStateSnapshot(
  input: BrainRuntimeStateInput = {}
): BrainRuntimeStateSnapshot {
  const resolvedTodayKey = input.todayKey || getTodayKey();

  return {
    profile: input.profile || {},
    activeTarget: input.targetState?.active || null,
    dailyLogs: Array.isArray(input.dailyLogs) ? input.dailyLogs : [],
    dateRange: input.dateRange || buildFallbackDateRange(resolvedTodayKey),
    todayKey: resolvedTodayKey,
    weightHistory: Array.isArray(input.weightHistory) ? input.weightHistory : [],
    programPhases: Array.isArray(input.programPhases) ? input.programPhases : [],
    activeProgramPhase: input.activeProgramPhase || null,
    persistedMemory: input.persistedMemory || null,
    previousStrategy: input.previousStrategy || null,
    strategyProgress: input.strategyProgress || {},
  };
}
