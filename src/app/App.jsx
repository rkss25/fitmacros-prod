import { useEffect, useState } from 'react';

import PublicRouter from './PublicRouter';
import AuthenticatedShell from './AuthenticatedShell';
import CenteredLoader from '../components/ui/CenteredLoader';
import GlobalFeedbackLayer from '../components/ui/GlobalFeedbackLayer';
import NetworkStatusBanner from '../components/system/NetworkStatusBanner';
import RuntimeFallbackScreen from '../components/system/RuntimeFallbackScreen';
import ConsentBanner from '../components/consent/ConsentBanner';

import {
  useAuthError,
  useAuthLoading,
  useAuthReady,
  useAuthUser,
  useInitAuthAction,
  useLoginWithGoogleAction,
  useLogoutAction,
} from '../stores/authStore.selectors';
import {
  useClearProfileAction,
  useIsOnboardingComplete,
  useLoadProfileAction,
  useProfileRecord,
} from '../stores/profileStore.selectors';
import {
  useActiveTab,
  useMoreContextScreen,
  useOpenMoreContextScreenAction,
  useResetMoreContextScreenAction,
  useResetPublicScreenAction,
  useResetUiAction,
  useSetActiveTabAction,
  useSetPublicScreenAction,
  useTheme,
} from '../stores/uiStore.selectors';
import {
  useBillingReady,
  useFeatureAllowed,
  usePlanKey,
  useUsageLimit,
  useRefreshBillingSnapshotAction,
  useResetBillingAction,
} from '../stores/billingStore.selectors';
import {
  useClearTargetAction,
  useLoadActiveTargetAction,
} from '../stores/targetStore.selectors';
import {
  useBlockingRuntimeIssue,
  useBootstrapRetryToken,
  useClearBlockingRuntimeIssueAction,
  useRequestBootstrapRetryAction,
} from '../stores/runtimeStore.selectors';
import {
  useClearTemplatesAction,
  useLoadTemplatesAction,
  useTemplates,
} from '../stores/templateStore.selectors';
import {
  useAutoLogReconciling,
  useClearDailyLogAction,
  useLoadDayEntriesAction,
  useLoadDaySummaryAction,
  useReconcileAutoLogsAction,
} from '../stores/dailyLogStore.selectors';
import { featureKeys } from '../domain/features';
import { reportError } from '../lib/observability/errorReporter';
import {
  executeSafeLocalRecoveryReset,
  markRecoveryReloadRequested,
  markRecoveryRetryRequested,
} from '../lib/runtime/recovery';
import useMobileViewportHardening from '../lib/hooks/useMobileViewportHardening';
import useRouteResolution from '../lib/hooks/useRouteResolution';
import useStripeSuccessPoller from '../lib/hooks/useStripeSuccessPoller';
import useAnalyticsContext from '../lib/hooks/useAnalyticsContext';
import useDocumentMetadata from '../lib/hooks/useDocumentMetadata';
import useAppBootstrap from '../lib/hooks/useAppBootstrap';
import useAccountDeletionGuard from '../lib/hooks/useAccountDeletionGuard';
import AccountDeletionRestorePrompt from '../features/account/AccountDeletionRestorePrompt';

export default function App() {
  useMobileViewportHardening();

  const [loginBusy, setLoginBusy] = useState(false);

  // ── Auth ──
  const user = useAuthUser();
  const authLoading = useAuthLoading();
  const authReady = useAuthReady();
  const initAuth = useInitAuthAction();
  const loginWithGoogle = useLoginWithGoogleAction();
  const logout = useLogoutAction();
  const authError = useAuthError();

  // ── Profile ──
  const profile = useProfileRecord();
  const loadProfile = useLoadProfileAction();
  const clearProfile = useClearProfileAction();

  // ── Targets ──
  const loadActiveTarget = useLoadActiveTargetAction();
  const clearTarget = useClearTargetAction();

  // ── Templates ──
  const templates = useTemplates();
  const loadTemplates = useLoadTemplatesAction();
  const clearTemplates = useClearTemplatesAction();

  // ── Daily log ──
  const loadDaySummary = useLoadDaySummaryAction();
  const loadDayEntries = useLoadDayEntriesAction();
  const reconcileAutoLogs = useReconcileAutoLogsAction();
  const autoLogReconciling = useAutoLogReconciling();
  const clearDailyLog = useClearDailyLogAction();

  // ── UI ──
  const activeTab = useActiveTab();
  const moreContextScreen = useMoreContextScreen();
  const setActiveTab = useSetActiveTabAction();
  const theme = useTheme();
  const openMoreContextScreen = useOpenMoreContextScreenAction();
  const resetMoreContextScreen = useResetMoreContextScreenAction();
  const setPublicScreen = useSetPublicScreenAction();
  const resetPublicScreen = useResetPublicScreenAction();
  const resetUi = useResetUiAction();

  // ── Billing ──
  const plan = usePlanKey();
  const billingReady = useBillingReady();
  const resetBilling = useResetBillingAction();
  const refreshBillingSnapshot = useRefreshBillingSnapshotAction();
  const autoLogEnabled = useFeatureAllowed(featureKeys.autoLog);
  const historyDaysLimit = useUsageLimit(featureKeys.unlimitedHistory);

  // ── Runtime ──
  const blockingRuntimeIssue = useBlockingRuntimeIssue();
  const bootstrapRetryToken = useBootstrapRetryToken();
  const clearBlockingRuntimeIssue = useClearBlockingRuntimeIssueAction();
  const requestBootstrapRetry = useRequestBootstrapRetryAction();

  // ── Derived ──
  const userId = user?.uid || '';
  const isOnboardingComplete = useIsOnboardingComplete();

  // ── Routing ──
  const {
    pathname,
    search,
    pathnamePublicScreen,
    navigatePublicScreen,
    syncBrowserLocation,
  } = useRouteResolution({
    authReady,
    userId,
    activeTab,
    moreContextScreen,
    setActiveTab,
    openMoreContextScreen,
    resetMoreContextScreen,
    setPublicScreen,
    resetPublicScreen,
  });

  // ── Stripe poller ──
  const premiumUpgradeStatus = useStripeSuccessPoller({
    authReady,
    search,
    userId,
    refreshBillingSnapshot,
    syncBrowserLocation,
  });

  const {
    accountDeletionPending,
    accountDeleted,
    accountDeletionExpiresAtMs,
    accountDeletionError,
    canBootstrapUserState,
    restorePendingDeletion,
    restorePendingDeletionBusy,
  } = useAccountDeletionGuard({ authReady, user });

  // ── Analytics + SEO ──
  useAnalyticsContext({
    pathname,
    theme,
    userId,
    plan,
    authReady,
  });

  useDocumentMetadata(pathname);

  // ── Bootstrap ──
  const appBootstrapping = useAppBootstrap({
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
    autoLogHistoryDaysLimit: historyDaysLimit,
    reconcileAutoLogs,
    autoLogReconciling,
    bootstrapRetryToken,
    canBootstrapUserState,
  });

  useEffect(() => {
    if (accountDeleted) {
      void logout();
    }
  }, [accountDeleted, logout]);

  // ── Login handler ──
  async function handleLogin() {
    try {
      setLoginBusy(true);
      await loginWithGoogle();
    } catch (error) {
      reportError(error, { area: 'auth', action: 'login_with_google' });
    } finally {
      setLoginBusy(false);
    }
  }

  // ═══════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════

  // Runtime fallback — blocking issue detected by safeguards
  if (blockingRuntimeIssue) {
    return (
      <>
        <RuntimeFallbackScreen
          issue={blockingRuntimeIssue}
          onRetry={() => {
            markRecoveryRetryRequested(blockingRuntimeIssue?.reasonCode);
            clearBlockingRuntimeIssue();
            requestBootstrapRetry();
          }}
          onResetLocalState={async () => {
            await executeSafeLocalRecoveryReset({ userId });
            requestBootstrapRetry();
          }}
          onReload={() => {
            markRecoveryReloadRequested(blockingRuntimeIssue?.reasonCode);
            window.location.reload();
          }}
        />
        <NetworkStatusBanner />
        <GlobalFeedbackLayer />
        <ConsentBanner />
      </>
    );
  }

  // Loading — auth or bootstrap in progress
  if (!authReady || authLoading || appBootstrapping) {
    return (
      <>
        <CenteredLoader fullScreen />
        <NetworkStatusBanner />
        <GlobalFeedbackLayer />
      </>
    );
  }

  // Public — unauthenticated visitor
  if (!user) {
    return (
      <>
        <PublicRouter
          activePublicScreen={pathnamePublicScreen}
          pathname={pathname}
          loginBusy={loginBusy}
          authError={authError}
          navigatePublicScreen={navigatePublicScreen}
          onLogin={handleLogin}
        />
        <NetworkStatusBanner />
        <GlobalFeedbackLayer />
        <ConsentBanner />
      </>
    );
  }

  if (user && accountDeletionPending) {
    return (
      <>
        <AccountDeletionRestorePrompt
          expiresAtMs={accountDeletionExpiresAtMs}
          error={accountDeletionError}
          restoring={restorePendingDeletionBusy}
          onRestore={restorePendingDeletion}
          onLogout={() => logout()}
        />
        <NetworkStatusBanner />
        <GlobalFeedbackLayer />
        <ConsentBanner />
      </>
    );
  }

  // Authenticated — onboarding or app shell
  return (
    <>
      <AuthenticatedShell
        key={isOnboardingComplete ? 'authenticated-app-shell' : 'authenticated-onboarding-flow'}
        isOnboardingComplete={isOnboardingComplete}
        pathname={pathname}
        userId={userId}
        activeTab={activeTab}
        premiumUpgradeStatus={premiumUpgradeStatus}
      />
      <NetworkStatusBanner />
      <GlobalFeedbackLayer />
      <ConsentBanner />
    </>
  );
}
