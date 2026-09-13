import { useEffect, type PropsWithChildren } from 'react';

import { useAuthSession } from '@/runtime/auth/AuthSessionContext';
import { usePlanKey, useStartBillingListenerAction, useStopBillingListenerAction } from '@/stores/billingStore.selectors';
import { useClearDailyLogAction, useLoadDayEntriesAction, useLoadDaySummaryAction } from '@/stores/dailyLogStore.selectors';
import { useClearProfileAction, useLoadProfileAction } from '@/stores/profileStore.selectors';
import { useClearTargetAction, useLoadActiveTargetAction } from '@/stores/targetStore.selectors';
import { useClearTemplatesAction, useLoadTemplatesAction } from '@/stores/templateStore.selectors';
import { useProgramPhaseStore } from '@/stores/programPhaseStore';
import { useWeightLogStore } from '@/stores/weightLogStore';
import { getTodayKey } from '@/lib/utils/date';
import billingService from '@/platform/billing/billingService.native';
import { reportError } from '@/lib/observability/errorReporter';
import { clearNativeAnalyticsIdentity, setNativeAnalyticsIdentity } from '@/platform/analytics/analyticsService.native';
import { clearNativeCrashIdentity, setNativeCrashIdentity } from '@/platform/observability/observabilityService.native';

/**
 * Native protected-runtime bootstrap.
 *
 * Expo Router owns navigation; Zustand owns shared product state; platform-
 * specific Firebase modules are selected by Metro through *.native.ts files.
 * This provider only hydrates the shared stores for the signed-in native user.
 */
export default function NativeProductRuntime({ children }: PropsWithChildren) {
  const session = useAuthSession();
  const loadProfile = useLoadProfileAction();
  const clearProfile = useClearProfileAction();
  const loadActiveTarget = useLoadActiveTargetAction();
  const clearTarget = useClearTargetAction();
  const loadTemplates = useLoadTemplatesAction();
  const clearTemplates = useClearTemplatesAction();
  const loadDaySummary = useLoadDaySummaryAction();
  const loadDayEntries = useLoadDayEntriesAction();
  const clearDailyLog = useClearDailyLogAction();
  const clearWeightLogs = useWeightLogStore((state) => state.clearWeightLogs);
  const clearProgramPhases = useProgramPhaseStore((state) => state.clearProgramPhases);
  const startBillingListener = useStartBillingListenerAction();
  const stopBillingListener = useStopBillingListenerAction();
  const uid = session.user?.uid || '';
  const plan = usePlanKey() || 'free';

  useEffect(() => {
    if (!uid) {
      void clearNativeAnalyticsIdentity().catch(() => {});
      void clearNativeCrashIdentity().catch(() => {});
      return;
    }
    void setNativeAnalyticsIdentity(uid, plan).catch(() => {});
    void setNativeCrashIdentity(uid, { plan: String(plan || 'free') }).catch(() => {});
  }, [plan, uid]);

  useEffect(() => {
    if (!billingService.status.available) {
      return undefined;
    }

    if (!uid) {
      void billingService.implementation?.provider.resetUser().catch((error) => {
        reportError(error, { area: 'billing', action: 'revenuecat_logout' });
      });
      return undefined;
    }

    void billingService.implementation?.provider.configureForUser(uid).catch((error) => {
      reportError(error, { area: 'billing', action: 'revenuecat_identify_user' });
    });

    return () => {
      void billingService.implementation?.provider.resetUser().catch((error) => {
        reportError(error, { area: 'billing', action: 'revenuecat_logout_cleanup' });
      });
    };
  }, [uid]);

  useEffect(() => {
    const clearUserScopedState = () => {
      stopBillingListener();
      clearProfile();
      clearTarget();
      clearTemplates();
      clearDailyLog();
      clearWeightLogs();
      clearProgramPhases();
    };

    // Shared Zustand stores intentionally survive route changes. Clear them at the
    // native authenticated-runtime boundary so a logout/account switch can never
    // reuse cached product data that belonged to the previous Firebase UID.
    clearUserScopedState();

    if (!uid) {
      return clearUserScopedState;
    }

    const todayKey = getTodayKey();
    void loadProfile(uid, { throwOnError: false });
    void loadActiveTarget(uid, { throwOnError: false });
    void loadTemplates(uid, { quiet: true, force: true });
    void loadDaySummary(uid, todayKey, { quiet: true, force: true });
    void loadDayEntries(uid, todayKey, { quiet: true, force: true });
    startBillingListener(uid);

    return clearUserScopedState;
  }, [
    clearDailyLog,
    clearProfile,
    clearProgramPhases,
    clearTarget,
    clearTemplates,
    clearWeightLogs,
    loadActiveTarget,
    loadDayEntries,
    loadDaySummary,
    loadProfile,
    loadTemplates,
    startBillingListener,
    stopBillingListener,
    uid,
  ]);

  return children;
}
