import { useEffect, useState } from 'react';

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
          loadProfile(userId),
          loadActiveTarget(userId),
          loadDaySummary(userId),
          loadDayEntries(userId),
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
          reportError(error, {
            area: 'app',
            action: 'bootstrap_data_degraded',
            reasonCode: getDataLayerReasonCode(error),
          });

          markRecoveryResolved({
            reasonCode: recoveryReasonCodes.recoveryRetryRequested,
            source: 'app_bootstrap_data_degraded',
            authenticated: true,
          });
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
  ]);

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
