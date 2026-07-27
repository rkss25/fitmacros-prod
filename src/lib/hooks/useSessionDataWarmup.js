import { useEffect, useRef } from 'react';

import { reportError } from '../observability/errorReporter';
import { useDailyLogStore } from '../../stores/dailyLogStore';
import { useTemplateStore } from '../../stores/templateStore';
import { useWeightLogStore } from '../../stores/weightLogStore';
import { useProgramPhaseStore } from '../../stores/programPhaseStore';

const SESSION_WARMUP_TTL_MS = 10 * 60 * 1000;
const SESSION_STORAGE_KEY_PREFIX = 'fitmacros.sessionWarmup.';
const CORE_HISTORY_PREFETCH_DAYS = 14;
const INSIGHTS_WARMUP_DAYS = 30;
const INSIGHTS_WEIGHT_LOG_LIMIT = 30;
const INSIGHTS_PROGRAM_PHASE_LIMIT = 24;

const memoryWarmupRuns = new Map();

function now() {
  return Date.now();
}

function getConnectionInfo() {
  if (typeof navigator === 'undefined') {
    return null;
  }

  return navigator.connection || navigator.mozConnection || navigator.webkitConnection || null;
}

function shouldDeferWarmupForConnection() {
  const connection = getConnectionInfo();

  if (!connection) {
    return false;
  }

  const effectiveType = String(connection.effectiveType || '').toLowerCase();
  return Boolean(connection.saveData || effectiveType === 'slow-2g' || effectiveType === '2g');
}

function readSessionTimestamp(uid, scope) {
  if (typeof window === 'undefined') {
    return Number(memoryWarmupRuns.get(`${uid}:${scope}`) || 0);
  }

  const storageKey = `${SESSION_STORAGE_KEY_PREFIX}${uid}.${scope}`;
  const sessionValue = Number(window.sessionStorage.getItem(storageKey) || 0);
  const memoryValue = Number(memoryWarmupRuns.get(`${uid}:${scope}`) || 0);

  return Math.max(sessionValue, memoryValue);
}

function writeSessionTimestamp(uid, scope) {
  const timestamp = now();
  const cacheKey = `${uid}:${scope}`;
  memoryWarmupRuns.set(cacheKey, timestamp);

  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.sessionStorage.setItem(
      `${SESSION_STORAGE_KEY_PREFIX}${uid}.${scope}`,
      String(timestamp)
    );
  } catch {
    // Session storage can be disabled in private browsing; the in-memory guard still protects this tab.
  }
}

function shouldRunWarmup(uid, scope) {
  const lastRunAt = readSessionTimestamp(uid, scope);
  return !lastRunAt || now() - lastRunAt > SESSION_WARMUP_TTL_MS;
}

function scheduleIdleTask(task, timeout = 900) {
  if (typeof window === 'undefined') {
    task();
    return () => {};
  }

  let cancelled = false;
  const runTask = () => {
    if (!cancelled) {
      task();
    }
  };

  if (typeof window.requestIdleCallback === 'function') {
    const handle = window.requestIdleCallback(runTask, { timeout });

    return () => {
      cancelled = true;
      window.cancelIdleCallback?.(handle);
    };
  }

  const handle = window.setTimeout(runTask, Math.min(timeout, 500));

  return () => {
    cancelled = true;
    window.clearTimeout(handle);
  };
}


async function warmFirebaseSession(uid) {
  const { warmAuthenticatedFirebaseSession } = await import('../firebase/sessionWarmupRepo');
  return warmAuthenticatedFirebaseSession(uid);
}

async function runWarmupStep(step, metadata) {
  try {
    const result = await step();

    if (result?.error) {
      return false;
    }

    return true;
  } catch (error) {
    reportError(error, {
      area: 'session_warmup',
      ...metadata,
    });
    return false;
  }
}

function buildCoreWarmupSteps(uid, historyDaysLimit) {
  const dailyLogStore = useDailyLogStore.getState();
  const templateStore = useTemplateStore.getState();
  const historyLimit = Number.isFinite(Number(historyDaysLimit))
    ? Math.min(Number(historyDaysLimit), CORE_HISTORY_PREFETCH_DAYS)
    : CORE_HISTORY_PREFETCH_DAYS;

  return [
    {
      name: 'firebase_session',
      run: () => warmFirebaseSession(uid),
    },
    {
      name: 'today_summary',
      run: () => dailyLogStore.loadDaySummary(uid, undefined, { quiet: true }),
    },
    {
      name: 'today_entries',
      run: () => dailyLogStore.loadDayEntries(uid, undefined, { quiet: true }),
    },
    {
      name: 'templates',
      run: () => templateStore.loadTemplates(uid, { quiet: true }),
    },
    {
      name: 'history_summary_cache',
      run: () => dailyLogStore.loadHistoryDays(uid, historyLimit, { prefetch: true }),
    },
    {
      name: 'brain_coaching_history',
      run: () => dailyLogStore.loadCoachingHistoryDays(uid),
    },
  ];
}

function buildRouteWarmupSteps(uid, activeTab, historyDaysLimit) {
  const dailyLogStore = useDailyLogStore.getState();
  const templateStore = useTemplateStore.getState();
  const weightLogStore = useWeightLogStore.getState();
  const programPhaseStore = useProgramPhaseStore.getState();
  const historyLimit = Number.isFinite(Number(historyDaysLimit))
    ? Math.min(Number(historyDaysLimit), CORE_HISTORY_PREFETCH_DAYS)
    : CORE_HISTORY_PREFETCH_DAYS;

  switch (activeTab) {
    case 'dashboard':
      return [
        {
          name: 'dashboard_today_summary',
          run: () => dailyLogStore.loadDaySummary(uid, undefined, { quiet: true }),
        },
        {
          name: 'dashboard_today_entries',
          run: () => dailyLogStore.loadDayEntries(uid, undefined, { quiet: true }),
        },
      ];
    case 'quickLog':
    case 'templates':
      return [
        {
          name: 'food_library_templates',
          run: () => templateStore.loadTemplates(uid, { quiet: true }),
        },
      ];
    case 'history':
      return [
        {
          name: 'history_summaries',
          run: () => dailyLogStore.loadHistoryDays(uid, historyLimit, { prefetch: true }),
        },
      ];
    case 'insights':
      return [
        {
          name: 'insights_history_summaries',
          run: () => dailyLogStore.loadHistoryDays(uid, INSIGHTS_WARMUP_DAYS, { prefetch: true }),
        },
        {
          name: 'insights_weight_logs',
          run: () => weightLogStore.loadWeightLogs(uid, {
            limit: INSIGHTS_WEIGHT_LOG_LIMIT,
            quiet: true,
          }),
        },
        {
          name: 'insights_program_phases',
          run: () => programPhaseStore.loadProgramPhases(uid, {
            limit: INSIGHTS_PROGRAM_PHASE_LIMIT,
            quiet: true,
          }),
        },
      ];
    default:
      return [];
  }
}

function runWarmupQueue(uid, scope, steps) {
  if (!uid || !steps.length || !shouldRunWarmup(uid, scope)) {
    return;
  }

  steps.reduce(async (chain, step) => {
    const previousSucceeded = await chain;
    const stepSucceeded = await runWarmupStep(step.run, {
      action: step.name,
      scope,
    });

    return previousSucceeded && stepSucceeded;
  }, Promise.resolve(true))
    .then((allSucceeded) => {
      if (allSucceeded) {
        writeSessionTimestamp(uid, scope);
      }
    });
}

export default function useSessionDataWarmup({
  enabled,
  userId,
  activeTab,
  historyDaysLimit,
}) {
  const lastCoreUidRef = useRef('');

  useEffect(() => {
    if (!enabled || !userId || shouldDeferWarmupForConnection()) {
      return undefined;
    }

    if (lastCoreUidRef.current === userId && !shouldRunWarmup(userId, 'core')) {
      return undefined;
    }

    lastCoreUidRef.current = userId;

    return scheduleIdleTask(() => {
      runWarmupQueue(userId, 'core', buildCoreWarmupSteps(userId, historyDaysLimit));
    }, 800);
  }, [enabled, historyDaysLimit, userId]);


  useEffect(() => {
    if (
      !enabled ||
      !userId ||
      typeof window === 'undefined' ||
      shouldDeferWarmupForConnection()
    ) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        return;
      }

      void warmFirebaseSession(userId);
    }, SESSION_WARMUP_TTL_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [enabled, userId]);

  useEffect(() => {
    if (!enabled || !userId || !activeTab || shouldDeferWarmupForConnection()) {
      return undefined;
    }

    return scheduleIdleTask(() => {
      const scope = `route.${activeTab}`;
      runWarmupQueue(userId, scope, buildRouteWarmupSteps(userId, activeTab, historyDaysLimit));
    }, 600);
  }, [activeTab, enabled, historyDaysLimit, userId]);
}

export function clearSessionDataWarmupForTests() {
  memoryWarmupRuns.clear();
}

export const sessionDataWarmupConfig = Object.freeze({
  coreHistoryPrefetchDays: CORE_HISTORY_PREFETCH_DAYS,
  insightsWarmupDays: INSIGHTS_WARMUP_DAYS,
  insightsWeightLogLimit: INSIGHTS_WEIGHT_LOG_LIMIT,
  insightsProgramPhaseLimit: INSIGHTS_PROGRAM_PHASE_LIMIT,
  sessionWarmupTtlMs: SESSION_WARMUP_TTL_MS,
});
