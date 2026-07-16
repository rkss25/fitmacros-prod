import { useEffect, useMemo } from 'react';
import { useWeightLogs } from './weightLogStore.selectors';
import { useProgramPhases } from './programPhaseStore.selectors';
import {
  usePersistedBrainMemory,
  useSyncBrainMemoryAction,
} from './brainMemoryStore.selectors';

import { runCoreEngine } from '../core/engine/publicRuntime';
import { buildSelectedCoreEngineInsights } from './coreEngine.presentation';
import { getTodayKey } from '../lib/utils/date';
import { useHistoryDays } from './dailyLogStore.selectors';
import { useSavedProfile } from './profileStore.selectors';
import { useEngineTargetState } from './targetStore.selectors';

// 🔒 SAFE ADDITIVE CONTRACT (NO OVERRIDES)
function buildContract(output = {}) {
  return {
    contract: {
      targets: output?.targets || {},
      progress: output?.progress || {},
      execution: output?.execution || {},
      metabolism: output?.metabolism || {},
      memory: output?.memory || {},
      guidance: output?.presentation?.guidance || {},
      insights: output?.presentation?.smartInsights || [],
      status: output?.status || {},
      context: output?.context || {},
    }
  };
}

function buildFallbackDateRange(todayKey = getTodayKey()) {
  return {
    startDate: todayKey,
    endDate: todayKey,
  };
}

export function buildSelectedCoreEngineOutput({
  profile = {},
  targetState = null,
  dailyLogs = [],
  dateRange = null,
  todayKey = getTodayKey(),
  weightHistory = [],
  programPhases = [],
  activeProgramPhase = null,
  persistedMemory = null,
} = {}) {
  const resolvedTodayKey = todayKey || getTodayKey();

  const rawOutput = runCoreEngine({
    profile: profile || {},
    activeTarget: targetState?.active || null,
    dailyLogs: Array.isArray(dailyLogs) ? dailyLogs : [],
    dateRange: dateRange || buildFallbackDateRange(resolvedTodayKey),
    todayKey: resolvedTodayKey,
    weightHistory: Array.isArray(weightHistory) ? weightHistory : [],
    programPhases: Array.isArray(programPhases) ? programPhases : [],
    activeProgramPhase: activeProgramPhase || null,
    persistedMemory: persistedMemory || null,
  });

  const contractLayer = buildContract(rawOutput);

  // ✅ DO NOT override anything from engine
  return {
    ...rawOutput,
    ...contractLayer,
  };
}

export function useCoreEngineOutput({
  profile = null,
  targetState = null,
  dailyLogs = null,
  dateRange = null,
  todayKey = '',
  weightHistory = [],
  programPhases = [],
  activeProgramPhase = null,
  userId = '',
} = {}) {
  const savedProfile = useSavedProfile();
  const resolvedTargetState = useEngineTargetState(profile || savedProfile);
  const historyDays = useHistoryDays();
  const savedWeightLogs = useWeightLogs();
  const savedProgramPhases = useProgramPhases();
  const persistedMemory = usePersistedBrainMemory(userId);
  const syncBrainMemory = useSyncBrainMemoryAction();

  const engineOutput = useMemo(() => {
    return buildSelectedCoreEngineOutput({
      profile: profile || savedProfile,
      targetState: targetState || resolvedTargetState,
      dailyLogs: dailyLogs || historyDays,
      dateRange,
      todayKey: todayKey || dateRange?.endDate || getTodayKey(),
      weightHistory: weightHistory?.length ? weightHistory : savedWeightLogs,
      programPhases: programPhases?.length ? programPhases : savedProgramPhases,
      activeProgramPhase,
      persistedMemory,
    });
  }, [
    dateRange,
    dailyLogs,
    historyDays,
    profile,
    resolvedTargetState,
    savedProfile,
    targetState,
    todayKey,
    activeProgramPhase,
    programPhases,
    savedProgramPhases,
    savedWeightLogs,
    weightHistory,
    persistedMemory,
  ]);

  const memoryFingerprint = engineOutput?.memory?.durability?.sourceFingerprint || '';
  const memoryShouldPersist = Boolean(engineOutput?.memory?.durability?.shouldPersist);

  useEffect(() => {
    if (!userId || !memoryShouldPersist || !memoryFingerprint) {
      return;
    }

    void syncBrainMemory(userId, engineOutput.memory, {
      todayKey: todayKey || dateRange?.endDate || getTodayKey(),
    });
  }, [
    dateRange?.endDate,
    engineOutput.memory,
    memoryFingerprint,
    memoryShouldPersist,
    syncBrainMemory,
    todayKey,
    userId,
  ]);

  return engineOutput;
}

export function useCoreEngineInsights(options = {}) {
  const engineOutput = useCoreEngineOutput(options);
  return useMemo(() => buildSelectedCoreEngineInsights(engineOutput), [engineOutput]);
}
