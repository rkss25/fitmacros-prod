import { useMemo } from 'react';
import { useWeightLogs } from './weightLogStore.selectors';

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
      guidance: output?.presentation?.guidance || {},
      insights: output?.presentation?.smartInsights || [],
      status: output?.status || {},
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
} = {}) {
  const resolvedTodayKey = todayKey || getTodayKey();

  const rawOutput = runCoreEngine({
    profile: profile || {},
    activeTarget: targetState?.active || null,
    dailyLogs: Array.isArray(dailyLogs) ? dailyLogs : [],
    dateRange: dateRange || buildFallbackDateRange(resolvedTodayKey),
    todayKey: resolvedTodayKey,
    weightHistory: Array.isArray(weightHistory) ? weightHistory : [],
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
} = {}) {
  const savedProfile = useSavedProfile();
  const resolvedTargetState = useEngineTargetState(profile || savedProfile);
  const historyDays = useHistoryDays();
  const savedWeightLogs = useWeightLogs();

  return useMemo(() => {
    return buildSelectedCoreEngineOutput({
      profile: profile || savedProfile,
      targetState: targetState || resolvedTargetState,
      dailyLogs: dailyLogs || historyDays,
      dateRange,
      todayKey: todayKey || dateRange?.endDate || getTodayKey(),
      weightHistory: weightHistory?.length ? weightHistory : savedWeightLogs,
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
    savedWeightLogs,
    weightHistory,
  ]);
}

export function useCoreEngineInsights(options = {}) {
  const engineOutput = useCoreEngineOutput(options);
  return useMemo(() => buildSelectedCoreEngineInsights(engineOutput), [engineOutput]);
}
