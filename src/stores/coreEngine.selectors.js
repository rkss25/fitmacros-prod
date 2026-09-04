import { useEffect, useMemo } from 'react';
import { useWeightLogs } from './weightLogStore.selectors';
import { useProgramPhases } from './programPhaseStore.selectors';
import {
  usePersistedBrainMemory,
  useSyncBrainMemoryAction,
} from './brainMemoryStore.selectors';
import {
  usePreviousBrainStrategy,
  useSyncBrainStrategyLifecycleAction,
} from './brainStrategyLifecycleStore.selectors';
import { useBrainStrategyProgress } from './brainStrategyProgressStore.selectors';

import { buildSelectedCoreEngineOutput } from '../runtime/brain/brainRuntime';
import { buildSelectedCoreEngineInsights } from './coreEngine.presentation';
import { getTodayKey } from '../lib/utils/date';
import {
  useCoachingHistoryDaysForUser,
  useCoachingHistoryLoaded,
  useCoachingHistoryRange,
  useCoachingHistoryUserId,
  useLoadCoachingHistoryDaysAction,
} from './dailyLogStore.selectors';
import { useSavedProfile } from './profileStore.selectors';
import { useEngineTargetState } from './targetStore.selectors';
import { trackBrainObservedTdee } from '../lib/observability/brainTelemetry';

export { buildSelectedCoreEngineOutput };

function buildFallbackDateRange(todayKey = getTodayKey()) {
  return {
    startDate: todayKey,
    endDate: todayKey,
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
  strategyProgress = {},
} = {}) {
  const savedProfile = useSavedProfile();
  const resolvedTargetState = useEngineTargetState(profile || savedProfile);
  const coachingHistoryDays = useCoachingHistoryDaysForUser(userId);
  const coachingHistoryLoaded = useCoachingHistoryLoaded();
  const coachingHistoryRange = useCoachingHistoryRange();
  const coachingHistoryUserId = useCoachingHistoryUserId();
  const loadCoachingHistoryDays = useLoadCoachingHistoryDaysAction();
  const savedWeightLogs = useWeightLogs();
  const savedProgramPhases = useProgramPhases();
  const persistedMemory = usePersistedBrainMemory(userId);
  const syncBrainMemory = useSyncBrainMemoryAction();
  const previousStrategy = usePreviousBrainStrategy(userId);
  const syncBrainStrategyLifecycle = useSyncBrainStrategyLifecycleAction();
  const storedStrategyProgress = useBrainStrategyProgress(userId, previousStrategy);

  const resolvedTodayKey = todayKey || coachingHistoryRange?.endDate || getTodayKey();
  const usesCanonicalCoachingInput = dailyLogs == null && dateRange == null;
  const canonicalCoachingInputReady = Boolean(
    !usesCanonicalCoachingInput
    || (
      userId
      && coachingHistoryLoaded
      && coachingHistoryUserId === userId
      && coachingHistoryRange?.endDate === resolvedTodayKey
    )
  );
  const resolvedDateRange = dateRange || coachingHistoryRange || buildFallbackDateRange(resolvedTodayKey);
  const resolvedDailyLogs = dailyLogs == null ? coachingHistoryDays : dailyLogs;

  useEffect(() => {
    if (!userId) return;
    void loadCoachingHistoryDays(userId, { todayKey: resolvedTodayKey });
  }, [loadCoachingHistoryDays, resolvedTodayKey, userId]);

  const engineOutput = useMemo(() => {
    return buildSelectedCoreEngineOutput({
      profile: profile || savedProfile,
      targetState: targetState || resolvedTargetState,
      dailyLogs: resolvedDailyLogs,
      dateRange: resolvedDateRange,
      todayKey: resolvedTodayKey,
      weightHistory: weightHistory?.length ? weightHistory : savedWeightLogs,
      programPhases: programPhases?.length ? programPhases : savedProgramPhases,
      activeProgramPhase,
      persistedMemory,
      previousStrategy,
      strategyProgress: { ...storedStrategyProgress, ...strategyProgress },
    });
  }, [
    resolvedDateRange,
    resolvedDailyLogs,
    resolvedTodayKey,
    profile,
    resolvedTargetState,
    savedProfile,
    targetState,
    activeProgramPhase,
    programPhases,
    savedProgramPhases,
    savedWeightLogs,
    weightHistory,
    persistedMemory,
    previousStrategy,
    storedStrategyProgress,
    strategyProgress,
  ]);

  useEffect(() => {
    if (!userId || !canonicalCoachingInputReady) return;
    trackBrainObservedTdee(engineOutput?.metabolism || null, { scopeKey: userId });
  }, [canonicalCoachingInputReady, engineOutput?.metabolism, userId]);

  useEffect(() => {
    if (!userId || !canonicalCoachingInputReady) {
      return;
    }

    syncBrainStrategyLifecycle(userId, engineOutput?.strategy || null);
  }, [canonicalCoachingInputReady, engineOutput?.strategy, syncBrainStrategyLifecycle, userId]);

  const memoryFingerprint = engineOutput?.memory?.durability?.sourceFingerprint || '';
  const memoryShouldPersist = Boolean(engineOutput?.memory?.durability?.shouldPersist);

  useEffect(() => {
    if (!userId || !canonicalCoachingInputReady || !memoryShouldPersist || !memoryFingerprint) {
      return;
    }

    void syncBrainMemory(userId, engineOutput.memory, {
      todayKey: resolvedTodayKey,
    });
  }, [
    canonicalCoachingInputReady,
    resolvedTodayKey,
    engineOutput.memory,
    memoryFingerprint,
    memoryShouldPersist,
    syncBrainMemory,
    userId,
  ]);

  return canonicalCoachingInputReady ? engineOutput : null;
}

export function useCoreEngineInsights(options = {}) {
  const engineOutput = useCoreEngineOutput(options);
  return useMemo(() => buildSelectedCoreEngineInsights(engineOutput), [engineOutput]);
}
