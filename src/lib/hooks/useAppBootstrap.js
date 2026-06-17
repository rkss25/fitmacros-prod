import { useCallback, useEffect, useRef, useState } from 'react';

import { createAsyncGuard } from '../react/asyncGuards';
import { trackEvent } from '../observability/analytics';
import { analyticsEvents } from '../observability/eventCatalog';
import { reportError } from '../observability/errorReporter';
import { useRuntimeStore } from '../../stores/runtimeStore';
import {
  buildRecoveryIssue,
  markRecoveryResolved,
} from '../runtime/recovery';
import { recoveryReasonCodes } from '../runtime/recoveryReasonCodes';
import { validateBootstrapPayload } from '../runtime/stateValidation';
import { useUiStore } from '../../stores/uiStore';
import { buildAutoLogTemplateStateSignature } from '../../domain/autoLog';
import { getDataLayerReasonCode, isDataLayerError } from '../runtime/dataLayerErrors';
import {
  markFirebaseAuthReady,
  markFirebaseSessionDegraded,
  markFirebaseSessionStarting,
  startFirebaseSessionController,
} from '../firebase/sessionController';


async function recoverFirebaseSessionForBootstrap(userId) {
  const { recoverAuthenticatedFirebaseSession } = await import('../firebase/sessionWarmupRepo');
  return recoverAuthenticatedFirebaseSession(userId);
}

const DATA_RECOVERY_RETRY_DELAYS_MS = [1500, 5000, 15000, 30000];

export default function useAppBootstrap({
  authReady,
  userId,
  initAuth,
  loadProfile,
  loadActiveTarget,
  loadTemplates,
  loadDaySummary,
  loadDayEntries,
  clearProfile,
  clearTarget,
  clearTemplates,
  clearDailyLog,
  resetUi,
  resetBilling,
  profile,
  templates,
  billingReady,
  autoLogEnabled,
  autoLogHistoryDaysLimit,
  reconcileAutoLogs,
  autoLogReconciling = false,
  bootstrapRetryToken,
  canBootstrapUserState = true,
  isOnboardingComplete = false,
}) {
  const [appBootstrapping, setAppBootstrapping] = useState(true);
  const [dataRecoveryRetryToken, setDataRecoveryRetryToken] = useState(0);

  useEffect(() => startFirebaseSessionController(), []);

  useEffect(() => {
    if (!authReady) {
      markFirebaseSessionStarting('auth_pending');
      return;
    }

    markFirebaseAuthReady(userId, { source: 'app_bootstrap_auth_state' });
  }, [authReady, userId]);
  const dataRecoveryTimerRef = useRef(null);
  const dataRecoveryAttemptRef = useRef(0);
  const dataRecoveryNeededRef = useRef(false);

  const clearDataRecoveryTimer = useCallback(() => {
    if (dataRecoveryTimerRef.current && typeof window !== 'undefined') {
      window.clearTimeout(dataRecoveryTimerRef.current);
    }

    dataRecoveryTimerRef.current = null;
  }, []);

  const resetDataRecoveryRetry = useCallback(() => {
    clearDataRecoveryTimer();
    dataRecoveryAttemptRef.current = 0;
    dataRecoveryNeededRef.current = false;
  }, [clearDataRecoveryTimer]);

  const requestDataRecoveryRetry = useCallback((source = 'data_layer') => {
    dataRecoveryNeededRef.current = true;

    if (typeof window === 'undefined') {
      setDataRecoveryRetryToken((value) => value + 1);
      return;
    }

    if (dataRecoveryTimerRef.current) {
      return;
    }

    const attemptIndex = Math.min(
      dataRecoveryAttemptRef.current,
      DATA_RECOVERY_RETRY_DELAYS_MS.length - 1
    );
    const delayMs = DATA_RECOVERY_RETRY_DELAYS_MS[attemptIndex];

    dataRecoveryTimerRef.current = window.setTimeout(() => {
      dataRecoveryTimerRef.current = null;
      dataRecoveryAttemptRef.current += 1;
      reportError(new Error('Scheduled Firestore session recovery retry.'), {
        area: 'app',
        action: 'bootstrap_data_recovery_retry_scheduled',
        source,
        attempt: dataRecoveryAttemptRef.current,
      });
      setDataRecoveryRetryToken((value) => value + 1);
    }, delayMs);
  }, []);

  useEffect(() => {
    const unsubscribe = initAuth();

    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [initAuth]);

  useEffect(() => {
    const guard = createAsyncGuard();

    async function bootstrapData() {
      if (!authReady) {
        return;
      }

      if (!userId || !canBootstrapUserState) {
        guard.run(() => {
          clearProfile();
          clearTarget();
          clearTemplates();
          clearDailyLog();
          resetUi();
          resetBilling();
          markRecoveryResolved({
            reasonCode: recoveryReasonCodes.recoveryRetryRequested,
            source: 'app_bootstrap_guest_state',
            authenticated: false,
          });
          setAppBootstrapping(false);
        });
        return;
      }

      guard.run(() => {
        setAppBootstrapping(true);
      });

      try {
        if (dataRecoveryRetryToken > 0) {
          const recoveryResult = await recoverFirebaseSessionForBootstrap(userId);

          if (recoveryResult?.error) {
            const recoveryError = new Error('Firestore session recovery warmup failed.');
            recoveryError.code = 'unavailable';
            throw recoveryError;
          }
        }

        const templatesPromise = Promise.resolve()
          .then(() => loadTemplates(userId))
          .catch((error) => {
            reportError(error, {
              area: 'app',
              action: 'bootstrap_templates_background',
            });
            return [];
          });

        const [profileResult, targetResult, daySummaryResult, dayEntriesResult] = await Promise.all([
          loadProfile(userId, { throwOnError: true }),
          loadActiveTarget(userId, { throwOnError: true }),
          loadDaySummary(userId, undefined, { quiet: true, throwOnError: true }),
          loadDayEntries(userId, undefined, { quiet: true, throwOnError: true }),
        ]);

        const bootstrapValidation = validateBootstrapPayload({
          profile: profileResult,
          target: targetResult,
          templates: [],
          daySummary: daySummaryResult,
          dayEntries: dayEntriesResult,
        });

        if (!bootstrapValidation.valid) {
          const validationError = new Error(bootstrapValidation.reason);

          reportError(validationError, {
            area: 'app',
            action: 'bootstrap_state_validation',
            reasonCode:
              bootstrapValidation.reasonCode ||
              recoveryReasonCodes.bootstrapPayloadInvalid,
          });

          useRuntimeStore.getState().setBlockingRuntimeIssue(
            buildRecoveryIssue({
              title: 'fitmacros paused after a state validation failure',
              description:
                'A runtime safeguard detected corrupted startup data and stopped the app before it could render a broken screen. Retry startup first, or reset unstable local state if this persists.',
              source: 'bootstrap_state_validation',
              reasonCode:
                bootstrapValidation.reasonCode ||
                recoveryReasonCodes.bootstrapPayloadInvalid,
            })
          );
          return;
        }

        if (!guard.isActive()) {
          return;
        }

        // Hydrate widget preferences from Firestore — enables cross-device sync.
        // Only overwrites localStorage if Firestore has non-empty arrays saved.
        // Runs after validation so we only hydrate from a verified profile.
        if (profileResult?.preferences) {
          useUiStore.getState().hydrateFromPreferences(profileResult.preferences);
        }

        resetDataRecoveryRetry();
        markRecoveryResolved({
          reasonCode: recoveryReasonCodes.recoveryRetryRequested,
          source: 'app_bootstrap_success',
          authenticated: true,
        });
        trackEvent(analyticsEvents.appBootstrapped, {
          authenticated: true,
        });

        void templatesPromise;
      } catch (error) {
        if (!guard.isActive()) {
          return;
        }

        if (isDataLayerError(error)) {
          const reasonCode = getDataLayerReasonCode(error);

          reportError(error, {
            area: 'app',
            action: 'bootstrap_data_degraded',
            reasonCode,
          });

          markFirebaseSessionDegraded(reasonCode, {
            uid: userId,
            source: 'app_bootstrap_data_degraded',
          });

          markRecoveryResolved({
            reasonCode: recoveryReasonCodes.recoveryRetryRequested,
            source: 'app_bootstrap_data_degraded',
            authenticated: true,
          });
          requestDataRecoveryRetry('bootstrap_data_degraded');
          return;
        }

        reportError(error, {
          area: 'app',
          action: 'bootstrap_data',
          reasonCode: recoveryReasonCodes.unrecoverableStartupError,
        });

        useRuntimeStore.getState().setBlockingRuntimeIssue(
          buildRecoveryIssue({
            title: 'fitmacros could not finish startup safely',
            description:
              'A runtime safeguard stopped startup because critical app data could not be loaded reliably. Retry startup first, or reset unstable local state if the problem continues.',
            source: 'bootstrap_data',
            reasonCode: recoveryReasonCodes.unrecoverableStartupError,
          })
        );
      } finally {
        guard.run(() => {
          setAppBootstrapping(false);
        });
      }
    }

    void bootstrapData();

    return () => {
      guard.dispose();
    };
  }, [
    authReady,
    userId,
    loadProfile,
    loadActiveTarget,
    loadTemplates,
    loadDaySummary,
    loadDayEntries,
    clearProfile,
    clearTarget,
    clearTemplates,
    clearDailyLog,
    resetUi,
    resetBilling,
    bootstrapRetryToken,
    canBootstrapUserState,
    dataRecoveryRetryToken,
    requestDataRecoveryRetry,
    resetDataRecoveryRetry,
  ]);


  useEffect(() => {
    if (!authReady || !userId || !canBootstrapUserState || typeof window === 'undefined') {
      return undefined;
    }

    let disposed = false;

    const requestLifecycleRecovery = (source) => {
      if (!dataRecoveryNeededRef.current) {
        return;
      }

      void recoverFirebaseSessionForBootstrap(userId)
        .then((result) => {
          if (disposed || result?.error) {
            return;
          }

          setDataRecoveryRetryToken((value) => value + 1);
        })
        .catch((error) => {
          reportError(error, {
            area: 'app',
            action: 'bootstrap_lifecycle_recovery',
            source,
            reasonCode: getDataLayerReasonCode(error) || 'data_layer_lifecycle_recovery_failed',
          });
        });
    };

    const handleOnline = () => requestLifecycleRecovery('online');
    const handleVisibilityChange = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        requestLifecycleRecovery('visibility_visible');
      }
    };

    window.addEventListener('online', handleOnline);

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }

    return () => {
      disposed = true;
      window.removeEventListener('online', handleOnline);

      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
    };
  }, [authReady, canBootstrapUserState, userId]);

  useEffect(() => {
    return () => {
      clearDataRecoveryTimer();
    };
  }, [clearDataRecoveryTimer]);
  useEffect(() => {
    if (
      !authReady ||
      appBootstrapping ||
      !billingReady ||
      !userId ||
      !profile ||
      !canBootstrapUserState ||
      !isOnboardingComplete
    ) {
      return;
    }

    const hasEnabledAutoLogTemplate = Boolean(
      buildAutoLogTemplateStateSignature(Array.isArray(templates) ? templates : [])
    );

    if (!autoLogEnabled || !hasEnabledAutoLogTemplate) {
      return;
    }

    void reconcileAutoLogs(userId, {
      profile,
      templates,
      isPremium: true,
      effectiveHistoryDays: autoLogHistoryDaysLimit,
    });
  }, [
    authReady,
    appBootstrapping,
    billingReady,
    userId,
    profile,
    templates,
    autoLogEnabled,
    autoLogHistoryDaysLimit,
    reconcileAutoLogs,
    autoLogReconciling,
    bootstrapRetryToken,
    canBootstrapUserState,
    isOnboardingComplete,
  ]);

  return appBootstrapping;
}
