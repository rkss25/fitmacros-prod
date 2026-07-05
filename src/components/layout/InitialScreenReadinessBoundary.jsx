import { useEffect, useState } from 'react';

import AppScreenSkeleton from '../ui/ScreenSkeletons';
import { useDailyLogStore } from '../../stores/dailyLogStore';
import { useTemplateStore } from '../../stores/templateStore';
import { useWeightLogStore } from '../../stores/weightLogStore';
import { useProgramPhaseStore } from '../../stores/programPhaseStore';
import { useAuthStore } from '../../stores/authStore';
import { useBillingStore } from '../../stores/billingStore';
import { useProfileStore } from '../../stores/profileStore';
import { useTargetStore } from '../../stores/targetStore';
import { buildSelectedEngineTargetState } from '../../stores/targetStore.selectors';
import { getTodayKey } from '../../lib/utils/date';

import {
  INITIAL_SCREEN_READINESS_SCREENS,
  INITIAL_SCREEN_SETTLE_MS,
} from './initialScreenReadinessConfig';

import styles from './InitialScreenReadinessBoundary.module.css';

const READINESS_SCREENS = new Set(INITIAL_SCREEN_READINESS_SCREENS);
const releasedInitialScreenKeys = new Set();

function getBoundaryKey(screen, routeKey) {
  return `${screen || 'generic'}:${routeKey || screen || 'generic'}`;
}

function isCurrentDaySummary(summary, dayKey) {
  return Boolean(summary?.dayId && summary.dayId === dayKey);
}

function hasTodaySummarySettled(state, dayKey) {
  return Boolean(
    state.daySummaryLastFetchedAtByDay?.[dayKey] ||
      isCurrentDaySummary(state.todaySummary, dayKey) ||
      state.todayError
  );
}

function hasTodayEntriesSettled(state, dayKey) {
  return Boolean(state.dayEntriesLastFetchedAtByDay?.[dayKey] || state.todayError);
}

function isProfilePending(profileRecord, profileLoading, profileLoadStatus) {
  return Boolean(
    profileLoading ||
      (!profileRecord && (profileLoadStatus === 'idle' || profileLoadStatus === 'loading'))
  );
}

function isTargetPending(targetLoading, targetLoadStatus) {
  return Boolean(targetLoading || targetLoadStatus === 'idle' || targetLoadStatus === 'loading');
}

function hasUsableDashboardTarget(targetState) {
  const activeTarget = targetState?.active || null;

  return Boolean(
    Number(activeTarget?.kcal || 0) > 0 &&
      Number(activeTarget?.proteinG || 0) > 0 &&
      Number(activeTarget?.carbsG || 0) > 0 &&
      Number(activeTarget?.fatG || 0) > 0
  );
}

function hasFailedDashboardTargetInputs(profileLoadStatus, targetLoadStatus) {
  return profileLoadStatus === 'failed' || targetLoadStatus === 'failed';
}

function useInitialScreenLoading(screen, externalLoading = false) {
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
  const todayKey = getTodayKey();
  const todaySummaryLoading = useDailyLogStore((state) => Boolean(state.todaySummaryLoading));
  const todayEntriesLoading = useDailyLogStore((state) => Boolean(state.todayEntriesLoading));
  const todayError = useDailyLogStore((state) => state.todayError || '');
  const todaySummarySettled = useDailyLogStore((state) => hasTodaySummarySettled(state, todayKey));
  const todayEntriesSettled = useDailyLogStore((state) => hasTodayEntriesSettled(state, todayKey));
  const profileRecord = useProfileStore((state) => state.profile || null);
  const profileLoading = useProfileStore((state) => Boolean(state.profileLoading));
  const profileLoadStatus = useProfileStore((state) => state.profileLoadStatus || 'idle');
  const activeTarget = useTargetStore((state) => state.activeTarget || null);
  const targetLoading = useTargetStore((state) => Boolean(state.targetLoading));
  const targetLoadStatus = useTargetStore((state) => state.targetLoadStatus || 'idle');

  const historySettled = Boolean(historyLastFetchedAt || historyDaysCount || historyError);
  const templatesSettled = Boolean(templatesLastFetchedAt || templatesCount || templateError);
  const dashboardProfilePending = isProfilePending(
    profileRecord,
    profileLoading,
    profileLoadStatus
  );
  const dashboardTargetPending = isTargetPending(targetLoading, targetLoadStatus);
  const dashboardTargetState = buildSelectedEngineTargetState(profileRecord?.profile || null, activeTarget);
  const dashboardTargetReady = hasUsableDashboardTarget(dashboardTargetState);
  const dashboardTargetFailed = hasFailedDashboardTargetInputs(profileLoadStatus, targetLoadStatus);

  if (externalLoading) {
    return true;
  }

  switch (screen) {
    case 'dashboard':
      return Boolean(
        todaySummaryLoading ||
          todayEntriesLoading ||
          (!todaySummarySettled && !todayError) ||
          (!todayEntriesSettled && !todayError) ||
          dashboardProfilePending ||
          dashboardTargetPending ||
          (!dashboardTargetReady && !dashboardTargetFailed)
      );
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
  externalLoading = false,
}) {
  const initialLoading = useInitialScreenLoading(screen, externalLoading);
  const boundaryKey = getBoundaryKey(screen, routeKey);
  const [releasedKeys, setReleasedKeys] = useState(() => new Set(releasedInitialScreenKeys));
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
      releasedInitialScreenKeys.add(boundaryKey);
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

