import { useEffect, useMemo, useState } from 'react';

import AppScreenSkeleton from '../ui/ScreenSkeletons';
import { getTodayKey } from '../../lib/utils/date';
import { useDailyLogStore } from '../../stores/dailyLogStore';
import { useTemplateStore } from '../../stores/templateStore';
import { useWeightLogStore } from '../../stores/weightLogStore';
import { useProgramPhaseStore } from '../../stores/programPhaseStore';
import { useAuthStore } from '../../stores/authStore';
import { useBillingStore } from '../../stores/billingStore';

import {
  INITIAL_SCREEN_READINESS_SCREENS,
  INITIAL_SCREEN_SETTLE_MS,
} from './initialScreenReadinessConfig';

import styles from './InitialScreenReadinessBoundary.module.css';

const READINESS_SCREENS = new Set(INITIAL_SCREEN_READINESS_SCREENS);

function isCurrentDaySummary(summary, dayKey) {
  return Boolean(summary?.dayId && summary.dayId === dayKey);
}

function hasFetchedToday(state, dayKey) {
  const summarySettled = Boolean(
    state.daySummaryLastFetchedAtByDay?.[dayKey] ||
      isCurrentDaySummary(state.todaySummary, dayKey)
  );
  const entriesSettled = Boolean(state.dayEntriesLastFetchedAtByDay?.[dayKey]);

  return summarySettled && entriesSettled;
}

function getBoundaryKey(screen, routeKey) {
  return `${screen || 'generic'}:${routeKey || screen || 'generic'}`;
}

function useInitialScreenLoading(screen) {
  const todayKey = useMemo(() => getTodayKey(), []);
  const todaySummaryLoading = useDailyLogStore((state) => Boolean(state.todaySummaryLoading));
  const todayEntriesLoading = useDailyLogStore((state) => Boolean(state.todayEntriesLoading));
  const todayFetched = useDailyLogStore((state) => hasFetchedToday(state, todayKey));
  const todayError = useDailyLogStore((state) => state.todayError || '');
  const historyDaysCount = useDailyLogStore((state) => state.historyDays?.length || 0);
  const historyLoading = useDailyLogStore((state) => Boolean(state.historyLoading));
  const historyLastFetchedAt = useDailyLogStore((state) => Number(state.historyLastFetchedAt || 0));
  const historyError = useDailyLogStore((state) => state.historyError || '');
  const templatesCount = useTemplateStore((state) => state.templates?.length || 0);
  const templatesLoading = useTemplateStore((state) => Boolean(state.templatesLoading));
  const templatesLastFetchedAt = useTemplateStore((state) => Number(state.templatesLastFetchedAt || 0));
  const templateError = useTemplateStore((state) => state.templateError || '');
  const weightLogsLoading = useWeightLogStore((state) => Boolean(state.weightLogsLoading));
  const programPhasesLoading = useProgramPhaseStore((state) => Boolean(state.programPhasesLoading));
  const billingLoading = useBillingStore((state) => Boolean(state.billingLoading));
  const adminClaimsStatus = useAuthStore((state) => state.adminClaimsStatus || 'idle');

  const historySettled = Boolean(historyLastFetchedAt || historyDaysCount || historyError);
  const templatesSettled = Boolean(templatesLastFetchedAt || templatesCount || templateError);

  switch (screen) {
    case 'dashboard':
      return Boolean(todaySummaryLoading || todayEntriesLoading || (!todayFetched && !todayError));
    case 'history':
      return Boolean(historyLoading || !historySettled);
    case 'quickLog':
      return Boolean(
        (templatesLoading || !templatesSettled) ||
          (historyLoading && !historySettled)
      );
    case 'templates':
      return Boolean(templatesLoading || !templatesSettled);
    case 'insights':
      return Boolean(historyLoading || weightLogsLoading || programPhasesLoading);
    case 'premium':
      return Boolean(billingLoading);
    case 'admin':
      return adminClaimsStatus === 'loading';
    case 'projectionSimulator':
      return Boolean(historyLoading && !historySettled);
    default:
      return false;
  }
}

export default function InitialScreenReadinessBoundary({
  children,
  screen = 'dashboard',
  routeKey = '',
}) {
  const initialLoading = useInitialScreenLoading(screen);
  const boundaryKey = getBoundaryKey(screen, routeKey);
  const [releasedKeys, setReleasedKeys] = useState(() => new Set());
  const [minimumSettled, setMinimumSettled] = useState(false);
  const shouldUseBoundary = READINESS_SCREENS.has(screen);
  const released = Boolean(!shouldUseBoundary || releasedKeys.has(boundaryKey));

  useEffect(() => {
    if (!shouldUseBoundary) {
      setMinimumSettled(true);
      return undefined;
    }

    setMinimumSettled(false);

    const timer = globalThis.setTimeout(() => {
      setMinimumSettled(true);
    }, INITIAL_SCREEN_SETTLE_MS);

    return () => {
      globalThis.clearTimeout(timer);
    };
  }, [boundaryKey, shouldUseBoundary]);

  useEffect(() => {
    if (!shouldUseBoundary || released || !minimumSettled || initialLoading) {
      return;
    }

    setReleasedKeys((currentKeys) => {
      if (currentKeys.has(boundaryKey)) {
        return currentKeys;
      }

      const nextKeys = new Set(currentKeys);
      nextKeys.add(boundaryKey);
      return nextKeys;
    });
  }, [boundaryKey, initialLoading, minimumSettled, released, shouldUseBoundary]);

  const showSkeleton = Boolean(shouldUseBoundary && !released);

  if (!showSkeleton) {
    return children;
  }

  return (
    <div className={styles.boundary} data-initial-screen-readiness={screen}>
      <div className={styles.hiddenScreen} aria-hidden="true">
        {children}
      </div>
      <AppScreenSkeleton screen={screen} />
    </div>
  );
}

