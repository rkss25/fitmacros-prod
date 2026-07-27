import { useEffect, useRef, useState } from 'react';

import PublicRouter from './PublicRouter';
import AuthenticatedShell from './AuthenticatedShell';
import CenteredLoader from '../components/ui/CenteredLoader';
import GlobalFeedbackLayer from '../components/ui/GlobalFeedbackLayer';
import NetworkStatusBanner from '../components/system/NetworkStatusBanner';
import RuntimeFallbackScreen from '../components/system/RuntimeFallbackScreen';
import ConsentBanner from '../components/consent/ConsentBanner';

import {
  useAuthBootstrapProfile,
  useAuthBootstrapWasCreated,
  useAuthBootstrapStatus,
  useAuthError,
  useAuthLoading,
  useAuthLoginHandoffActive,
  useEmailLinkEmail,
  useEmailLinkRetryAfterSeconds,
  useEmailLinkStatus,
  useAuthReady,
  useAuthUser,
  useClearAuthLoginHandoffAction,
  useFacebookLoginInProgress,
  useInitAuthAction,
  useLoginWithEmailLinkAction,
  useCompleteEmailLinkFromUrlAction,
  useLoginWithFacebookAction,
  useLoginWithGoogleAction,
  useLogoutAction,
} from '../stores/authStore.selectors';
import {
  useClearProfileAction,
  useIsOnboardingComplete,
  useLoadProfileAction,
  useProfileLoadStatus,
  useProfileRecord,
  useSetProfileLocalAction,
} from '../stores/profileStore.selectors';
import {
  useActiveTab,
  useMoreContextScreen,
  useOpenMoreContextScreenAction,
  useResetMoreContextScreenAction,
  useResetPublicScreenAction,
  useResetUiAction,
  useClearFeedbackAction,
  useShowFeedbackToastAction,
  useAccent,
  useSetActiveTabAction,
  useSetPublicScreenAction,
  useTheme,
} from '../stores/uiStore.selectors';
import {
  useBillingReady,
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
  useClearDailyLogAction,
  useLoadDayEntriesAction,
  useLoadDaySummaryAction,
} from '../stores/dailyLogStore.selectors';
import {
  useClearBrainMemoryAction,
  useLoadBrainMemoryAction,
} from '../stores/brainMemoryStore.selectors';
import { useClearBrainStrategyLifecycleAction } from '../stores/brainStrategyLifecycleStore.selectors';
import { useClearBrainStrategyProgressAction } from '../stores/brainStrategyProgressStore.selectors';
import { featureKeys } from '../domain/features';
import { reportError } from '../lib/observability/errorReporter';
import {
  executeSafeLocalRecoveryReset,
  markRecoveryReloadRequested,
  markRecoveryRetryRequested,
} from '../lib/runtime/recovery';
import {
  requestDeploymentUpdateReload,
  requestOfflineRecoveryReload,
} from '../lib/runtime/deploymentUpdateRecovery';
import useMobileViewportHardening from '../lib/hooks/useMobileViewportHardening';
import useNativeAuthDeepLinks from '../lib/hooks/useNativeAuthDeepLinks';
import useRouteResolution from '../lib/hooks/useRouteResolution';
import useAnalyticsContext from '../lib/hooks/useAnalyticsContext';
import useDocumentMetadata from '../lib/hooks/useDocumentMetadata';
import useAppBootstrap from '../lib/hooks/useAppBootstrap';
import useSessionDataWarmup from '../lib/hooks/useSessionDataWarmup';
import usePwaInstallPrompt from '../lib/hooks/usePwaInstallPrompt';
import usePwaUpdateAvailable from '../lib/hooks/usePwaUpdateAvailable';
import useNetworkStatus from '../lib/hooks/useNetworkStatus';
import useAccountDeletionGuard from '../lib/hooks/useAccountDeletionGuard';
import { initializeMobileInteractionGuard } from '../lib/ui/mobileInteractionGuard';
import AccountDeletionRestorePrompt from '../features/account/AccountDeletionRestorePrompt';
import { ONBOARDING_ROUTE } from './routes.config';
import {
  getAuthLoadingMessage,
  getConfirmedOnboardingStatus,
  ONBOARDING_STATUS,
} from './authLoaderMessages';

function isProfileForUser(profile, userId) {
  if (!profile || !userId) {
    return false;
  }

  return !profile.uid || profile.uid === userId;
}

export default function App() {
  useMobileViewportHardening();
  usePwaInstallPrompt();
  useEffect(() => {
    return initializeMobileInteractionGuard();
  }, []);

  const { offline } = useNetworkStatus();
  const { available: startupPwaUpdateAvailable, applyUpdate: applyStartupPwaUpdate } = usePwaUpdateAvailable();
  const showFeedbackToast = useShowFeedbackToastAction();

  const [loginBusy, setLoginBusy] = useState(false);
  const [facebookLoginBusy, setFacebookLoginBusy] = useState(false);
  const [authenticatedShellEntered, setAuthenticatedShellEntered] = useState(false);
  const [startupOfflineRecoveryActive, setStartupOfflineRecoveryActive] = useState(false);
  const startupPwaUpdateAppliedRef = useRef(false);

  // ── Auth ──
  const user = useAuthUser();
  const authLoading = useAuthLoading();
  const authReady = useAuthReady();
  const authLoginHandoffActive = useAuthLoginHandoffActive();
  const facebookStoreLoginInProgress = useFacebookLoginInProgress();
  const emailLinkStatus = useEmailLinkStatus();
  const emailLinkEmail = useEmailLinkEmail();
  const emailLinkRetryAfterSeconds = useEmailLinkRetryAfterSeconds();
  const authBootstrapProfile = useAuthBootstrapProfile();
  const authBootstrapWasCreated = useAuthBootstrapWasCreated();
  const authBootstrapStatus = useAuthBootstrapStatus();
  const clearAuthLoginHandoff = useClearAuthLoginHandoffAction();
  const initAuth = useInitAuthAction();
  const loginWithEmailLink = useLoginWithEmailLinkAction();
  const completeEmailLinkFromUrl = useCompleteEmailLinkFromUrlAction();
  useNativeAuthDeepLinks(completeEmailLinkFromUrl);
  const loginWithFacebook = useLoginWithFacebookAction();
  const loginWithGoogle = useLoginWithGoogleAction();
  const logout = useLogoutAction();
  const authError = useAuthError();

  // ── Profile ──
  const profile = useProfileRecord();
  const profileLoadStatus = useProfileLoadStatus();
  const loadProfile = useLoadProfileAction();
  const clearProfile = useClearProfileAction();
  const setProfileLocal = useSetProfileLocalAction();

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
  const clearDailyLog = useClearDailyLogAction();

  // ── Brain memory ──
  const loadBrainMemory = useLoadBrainMemoryAction();
  const clearBrainMemory = useClearBrainMemoryAction();
  const clearBrainStrategyLifecycle = useClearBrainStrategyLifecycleAction();
  const clearBrainStrategyProgress = useClearBrainStrategyProgressAction();

  // ── UI ──
  const activeTab = useActiveTab();
  const moreContextScreen = useMoreContextScreen();
  const setActiveTab = useSetActiveTabAction();
  const theme = useTheme();
  const accent = useAccent();
  const openMoreContextScreen = useOpenMoreContextScreenAction();
  const resetMoreContextScreen = useResetMoreContextScreenAction();
  const setPublicScreen = useSetPublicScreenAction();
  const resetPublicScreen = useResetPublicScreenAction();
  const resetUi = useResetUiAction();
  const clearFeedback = useClearFeedbackAction();

  // ── Billing ──
  const plan = usePlanKey();
  const billingReady = useBillingReady();
  const resetBilling = useResetBillingAction();
  const refreshBillingSnapshot = useRefreshBillingSnapshotAction();
  const historyDaysLimit = useUsageLimit(featureKeys.unlimitedHistory);

  // ── Runtime ──
  const blockingRuntimeIssue = useBlockingRuntimeIssue();
  const bootstrapRetryToken = useBootstrapRetryToken();
  const clearBlockingRuntimeIssue = useClearBlockingRuntimeIssueAction();
  const requestBootstrapRetry = useRequestBootstrapRetryAction();

  // ── Derived ──
  const userId = user?.uid || '';
  const isOnboardingComplete = useIsOnboardingComplete();
  const profileForCurrentUser = isProfileForUser(profile, userId) ? profile : null;
  const bootstrapProfileForCurrentUser = isProfileForUser(authBootstrapProfile, userId)
    ? authBootstrapProfile
    : null;
  const confirmedProfile = profileForCurrentUser || bootstrapProfileForCurrentUser;
  const onboardingStatus = getConfirmedOnboardingStatus({
    profile: confirmedProfile,
    wasCreated: authBootstrapWasCreated,
  });
  const profileReadDegraded = Boolean(
    userId &&
      onboardingStatus === ONBOARDING_STATUS.unknown &&
      (profileLoadStatus === 'failed' || authBootstrapStatus === 'failed')
  );
  const profileKnown = Boolean(
    userId &&
      (onboardingStatus !== ONBOARDING_STATUS.unknown || profileReadDegraded)
  );
  const resolvedIsOnboardingComplete = profileKnown
    ? onboardingStatus === ONBOARDING_STATUS.complete ||
      Boolean(isOnboardingComplete && confirmedProfile?.onboardingCompleted) ||
      profileReadDegraded
    : false;
  const resolvedIsOnboardingIncomplete = Boolean(
    profileKnown && onboardingStatus === ONBOARDING_STATUS.incomplete
  );
  const isOnboardingRoute = Boolean(
    typeof window !== 'undefined' && window.location.pathname === ONBOARDING_ROUTE
  );

  useEffect(() => {
    if (!bootstrapProfileForCurrentUser || profileForCurrentUser) {
      return;
    }

    setProfileLocal(bootstrapProfileForCurrentUser);
  }, [bootstrapProfileForCurrentUser, profileForCurrentUser, setProfileLocal]);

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
    isOnboardingComplete: resolvedIsOnboardingComplete,
    profileKnown,
    activeTab,
    moreContextScreen,
    setActiveTab,
    openMoreContextScreen,
    resetMoreContextScreen,
    setPublicScreen,
    resetPublicScreen,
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
    accent,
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
    loadBrainMemory,
    clearBrainMemory,
    clearBrainStrategyLifecycle,
    clearBrainStrategyProgress,
    resetUi,
    resetBilling,
    profile: confirmedProfile,
    templates,
    billingReady,
    bootstrapRetryToken,
    canBootstrapUserState,
    isOnboardingComplete: resolvedIsOnboardingComplete,
  });

  useSessionDataWarmup({
    enabled: Boolean(
      authReady &&
        userId &&
        !appBootstrapping &&
        profileKnown &&
        resolvedIsOnboardingComplete &&
        canBootstrapUserState
    ),
    userId,
    activeTab,
    historyDaysLimit,
  });


  const profileStillPending = Boolean(userId && authReady && !profileKnown);
  const shouldBlockForAppBootstrap = Boolean(
    appBootstrapping && userId && !profileKnown
  );
  const startupLoading = Boolean(
    !authReady ||
      authLoading ||
      shouldBlockForAppBootstrap ||
      profileStillPending ||
      authLoginHandoffActive
  );
  const startupLoaderMessage = getAuthLoadingMessage({
    authLoading,
    authLoginHandoffActive,
    authReady,
    isOnboardingRoute,
    onboardingStatus,
    profileKnown,
    userId,
  });

  const startupOfflineBlocked = Boolean(startupLoading && offline);
  const blockingStartupRecovery = Boolean(startupOfflineRecoveryActive || startupOfflineBlocked);
  const shouldMountSystemNotifications = Boolean(
    authenticatedShellEntered &&
      user &&
      resolvedIsOnboardingComplete &&
      !startupLoading &&
      !blockingRuntimeIssue &&
      !blockingStartupRecovery
  );

  useEffect(() => {
    if (
      !startupLoading ||
      offline ||
      !startupPwaUpdateAvailable ||
      startupPwaUpdateAppliedRef.current
    ) {
      return;
    }

    startupPwaUpdateAppliedRef.current = true;
    void applyStartupPwaUpdate();
  }, [applyStartupPwaUpdate, offline, startupLoading, startupPwaUpdateAvailable]);

  useEffect(() => {
    if (startupOfflineBlocked) {
      setStartupOfflineRecoveryActive(true);
    }
  }, [startupOfflineBlocked]);

  useEffect(() => {
    if (blockingRuntimeIssue || blockingStartupRecovery) {
      clearFeedback();
    }
  }, [blockingRuntimeIssue, blockingStartupRecovery, clearFeedback]);

  useEffect(() => {
    if (user && resolvedIsOnboardingComplete && !startupLoading && !blockingRuntimeIssue && !blockingStartupRecovery) {
      setAuthenticatedShellEntered(true);
      return;
    }

    setAuthenticatedShellEntered(false);
  }, [blockingRuntimeIssue, blockingStartupRecovery, resolvedIsOnboardingComplete, startupLoading, user]);

  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }

    if (authenticatedShellEntered) {
      document.documentElement.setAttribute('data-app-shell-entered', 'true');
      return;
    }

    document.documentElement.removeAttribute('data-app-shell-entered');
  }, [authenticatedShellEntered]);

  useEffect(() => {
    if (accountDeleted) {
      void logout();
    }
  }, [accountDeleted, logout]);

  useEffect(() => {
    if (
      !authLoginHandoffActive ||
      !user ||
      !authReady ||
      authLoading ||
      shouldBlockForAppBootstrap ||
      !profileKnown
    ) {
      return;
    }

    clearAuthLoginHandoff();
  }, [
    authLoading,
    authLoginHandoffActive,
    authReady,
    clearAuthLoginHandoff,
    profileKnown,
    shouldBlockForAppBootstrap,
    user,
  ]);

  // ── Login handlers ──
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

  async function handleFacebookLogin() {
    try {
      setFacebookLoginBusy(true);
      await loginWithFacebook();
    } catch (error) {
      reportError(error, { area: 'auth', action: 'login_with_facebook' });
    } finally {
      setFacebookLoginBusy(false);
    }
  }

  async function handleEmailLogin(email) {
    try {
      await loginWithEmailLink(email);
    } catch (error) {
      reportError(error, { area: 'auth', action: 'login_with_email_link' });
    }
  }

  // ═══════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════

  // Runtime fallback — blocking issue detected by safeguards
  if (blockingRuntimeIssue || blockingStartupRecovery) {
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
            const didReload = runtimeIssue?.reasonCode === 'startup_offline'
              ? requestOfflineRecoveryReload()
              : requestDeploymentUpdateReload();
            return didReload;
          }}
          autoReloadOnUpdate={!authenticatedShellEntered}
        />
        <ConsentBanner />
      </>
    );
  }

  // Startup/auth loader. The copy comes from confirmed auth/profile state only;
  // route state is never used to decide whether onboarding is required.
  if (startupLoading) {
    return (
      <>
        <CenteredLoader fullScreen message={startupLoaderMessage} />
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
          facebookLoginBusy={facebookLoginBusy || facebookStoreLoginInProgress}
          emailLinkStatus={emailLinkStatus}
          emailLinkEmail={emailLinkEmail}
          emailLinkRetryAfterSeconds={emailLinkRetryAfterSeconds}
          authError={authError}
          navigatePublicScreen={navigatePublicScreen}
          onLogin={handleLogin}
          onFacebookLogin={handleFacebookLogin}
          onEmailLogin={handleEmailLogin}
        />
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
        <GlobalFeedbackLayer />
        <ConsentBanner />
      </>
    );
  }

  // Authenticated — onboarding or app shell
  return (
    <>
      <AuthenticatedShell
        key={resolvedIsOnboardingComplete ? 'authenticated-app-shell' : 'authenticated-onboarding-flow'}
        isOnboardingComplete={resolvedIsOnboardingComplete}
        pathname={pathname}
        userId={userId}
        activeTab={activeTab}
      />
      {shouldMountSystemNotifications ? <NetworkStatusBanner /> : null}
      <GlobalFeedbackLayer suppressLoading={!shouldMountSystemNotifications} />
      <ConsentBanner />
    </>
  );
}
