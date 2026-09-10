import { useCallback, useEffect, useMemo, type ReactNode } from 'react';

import AccountDeletionRestorePrompt from '@/features/account/AccountDeletionRestorePrompt';
import AuthenticatedShell from '@/legacy-app/AuthenticatedShell';
import { ONBOARDING_STATUS } from '@/runtime/auth/authSessionModel';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';
import CenteredLoader from '@/components/ui/CenteredLoader';
import GlobalFeedbackLayer from '@/components/ui/GlobalFeedbackLayer';
import NetworkStatusBanner from '@/components/system/NetworkStatusBanner';
import RuntimeFallbackScreen from '@/components/system/RuntimeFallbackScreen';
import { ProtectedNavigationProvider } from '@/navigation/protected/ProtectedNavigationContext';
import useAccountDeletionGuard from '@/lib/hooks/useAccountDeletionGuard';
import useAppBootstrap from '@/lib/hooks/useAppBootstrap';
import useNetworkStatus from '@/lib/hooks/useNetworkStatus';
import useSessionDataWarmup from '@/lib/hooks/useSessionDataWarmup';
import {
  executeSafeLocalRecoveryReset,
  markRecoveryReloadRequested,
  markRecoveryRetryRequested,
} from '@/lib/runtime/recovery';
import {
  requestDeploymentUpdateReload,
  requestOfflineRecoveryReload,
} from '@/lib/runtime/deploymentUpdateRecovery';
import { featureKeys } from '@/domain/features';
import {
  useBillingReady,
  useResetBillingAction,
  useUsageLimit,
} from '@/stores/billingStore.selectors';
import {
  useClearBrainMemoryAction,
  useLoadBrainMemoryAction,
} from '@/stores/brainMemoryStore.selectors';
import { useClearBrainStrategyLifecycleAction } from '@/stores/brainStrategyLifecycleStore.selectors';
import { useClearBrainStrategyProgressAction } from '@/stores/brainStrategyProgressStore.selectors';
import {
  useClearDailyLogAction,
  useLoadDayEntriesAction,
  useLoadDaySummaryAction,
} from '@/stores/dailyLogStore.selectors';
import {
  useClearProfileAction,
  useLoadProfileAction,
  useProfileRecord,
} from '@/stores/profileStore.selectors';
import {
  useBlockingRuntimeIssue,
  useBootstrapRetryToken,
  useClearBlockingRuntimeIssueAction,
  useRequestBootstrapRetryAction,
} from '@/stores/runtimeStore.selectors';
import {
  useClearTargetAction,
  useLoadActiveTargetAction,
} from '@/stores/targetStore.selectors';
import {
  useClearTemplatesAction,
  useLoadTemplatesAction,
  useTemplates,
} from '@/stores/templateStore.selectors';
import {
  useActiveTab,
  useResetUiAction,
} from '@/stores/uiStore.selectors';

import useLegacyProtectedRouteSync from './useLegacyProtectedRouteSync.web';

type AuthenticatedFeatureRuntimeProps = {
  path?: string;
  children?: ReactNode;
};

const completedProtectedBootstrapUsers = new WeakSet<object>();

function getSessionUserObject(user: unknown): object | null {
  return user && typeof user === 'object' ? user as object : null;
}

export default function AuthenticatedFeatureRuntime({ path = '' }: AuthenticatedFeatureRuntimeProps) {
  const session = useAuthSession();
  const sessionUserObject = getSessionUserObject(session.user);
  const userId = session.user?.uid || '';
  const isOnboardingComplete = session.onboardingStatus === ONBOARDING_STATUS.complete;
  const activeTab = useActiveTab();
  const { pathname, navigateToTab, navigateToMoreScreen } = useLegacyProtectedRouteSync(path);
  const protectedNavigation = useMemo(() => Object.freeze({
    navigateToTab,
    navigateToMoreScreen,
  }), [navigateToMoreScreen, navigateToTab]);

  const loadProfile = useLoadProfileAction();
  const clearProfile = useClearProfileAction();
  const loadActiveTarget = useLoadActiveTargetAction();
  const clearTarget = useClearTargetAction();
  const templates = useTemplates();
  const loadTemplates = useLoadTemplatesAction();
  const clearTemplates = useClearTemplatesAction();
  const loadDaySummary = useLoadDaySummaryAction();
  const loadDayEntries = useLoadDayEntriesAction();
  const clearDailyLog = useClearDailyLogAction();
  const loadBrainMemory = useLoadBrainMemoryAction();
  const clearBrainMemory = useClearBrainMemoryAction();
  const clearBrainStrategyLifecycle = useClearBrainStrategyLifecycleAction();
  const clearBrainStrategyProgress = useClearBrainStrategyProgressAction();
  const resetUi = useResetUiAction();
  const billingReady = useBillingReady();
  const resetBilling = useResetBillingAction();
  const bootstrapRetryToken = useBootstrapRetryToken();
  const blockingRuntimeIssue = useBlockingRuntimeIssue();
  const clearBlockingRuntimeIssue = useClearBlockingRuntimeIssueAction();
  const requestBootstrapRetry = useRequestBootstrapRetryAction();
  const profile = useProfileRecord();
  const historyDaysLimit = useUsageLimit(featureKeys.unlimitedHistory);
  const { offline } = useNetworkStatus();

  const {
    accountDeletionPending,
    accountDeleted,
    accountDeletionExpiresAtMs,
    accountDeletionError,
    canBootstrapUserState,
    restorePendingDeletion,
    restorePendingDeletionBusy,
  } = useAccountDeletionGuard({ authReady: session.authReady, user: session.user });

  const noopInitAuth = useCallback(() => undefined, []);

  const appBootstrapping = useAppBootstrap({
    authReady: session.authReady,
    userId,
    initAuth: noopInitAuth,
    loadProfile,
    loadActiveTarget,
    loadTemplates,
    loadDaySummary,
    loadDayEntries,
    clearProfile,
    clearTarget,
    clearTemplates,
    clearDailyLog,
    loadBrainMemory,
    clearBrainMemory,
    clearBrainStrategyLifecycle,
    clearBrainStrategyProgress,
    resetUi,
    resetBilling,
    profile,
    templates,
    billingReady,
    bootstrapRetryToken,
    canBootstrapUserState,
    isOnboardingComplete,
  });

  useSessionDataWarmup({
    enabled: Boolean(
      session.authReady
        && userId
        && !appBootstrapping
        && session.profileKnown
        && isOnboardingComplete
        && canBootstrapUserState
    ),
    userId,
    activeTab,
    historyDaysLimit,
  });

  useEffect(() => {
    if (accountDeleted) {
      void session.logout();
    }
  }, [accountDeleted, session]);

  useEffect(() => {
    if (!appBootstrapping && sessionUserObject) {
      completedProtectedBootstrapUsers.add(sessionUserObject);
    }
  }, [appBootstrapping, sessionUserObject]);

  const showInitialBootstrapLoader = Boolean(
    appBootstrapping
      && (!sessionUserObject || !completedProtectedBootstrapUsers.has(sessionUserObject))
  );

  if (accountDeletionPending) {
    return (
      <>
        <AccountDeletionRestorePrompt
          expiresAtMs={accountDeletionExpiresAtMs}
          error={accountDeletionError}
          restoring={restorePendingDeletionBusy}
          onRestore={restorePendingDeletion}
          onLogout={() => session.logout()}
        />
        <GlobalFeedbackLayer />
      </>
    );
  }

  if (blockingRuntimeIssue || (appBootstrapping && offline)) {
    const runtimeIssue = blockingRuntimeIssue || {
      title: 'You are currently offline.',
      description: 'Reconnect, then reload fitmacros.',
      reasonCode: 'startup_offline',
      source: 'startup_offline',
    };

    return (
      <>
        <RuntimeFallbackScreen
          issue={runtimeIssue}
          onRetry={() => {
            markRecoveryRetryRequested(runtimeIssue?.reasonCode);
            clearBlockingRuntimeIssue();
            requestBootstrapRetry();
          }}
          onResetLocalState={async () => {
            await executeSafeLocalRecoveryReset({ userId });
            requestBootstrapRetry();
          }}
          onReload={() => {
            markRecoveryReloadRequested(runtimeIssue?.reasonCode);
            return runtimeIssue?.reasonCode === 'startup_offline'
              ? requestOfflineRecoveryReload()
              : requestDeploymentUpdateReload();
          }}
          autoReloadOnUpdate={false}
        />
        <GlobalFeedbackLayer />
      </>
    );
  }

  if (showInitialBootstrapLoader) {
    return <CenteredLoader fullScreen />;
  }

  return (
    <ProtectedNavigationProvider value={protectedNavigation}>
      <>
      <AuthenticatedShell
        activeTab={activeTab}
        isOnboardingComplete={isOnboardingComplete}
        pathname={pathname}
        userId={userId}
      />
      {isOnboardingComplete ? <NetworkStatusBanner /> : null}
      <GlobalFeedbackLayer suppressLoading={!isOnboardingComplete} />
      </>
    </ProtectedNavigationProvider>
  );
}
