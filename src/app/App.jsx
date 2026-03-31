import { Suspense, lazy, useState } from 'react';

import LoginScreen from '../features/auth/LoginScreen';
import LandingScreen from '../features/public/LandingScreen';
import FeaturesScreen from '../features/public/FeaturesScreen';
import PricingScreen from '../features/public/PricingScreen';
import TermsScreen from '../features/legal/TermsScreen';
import PrivacyScreen from '../features/legal/PrivacyScreen';
import PublicChrome from '../components/layout/PublicChrome';
import InfoPageScreen from '../features/public/InfoPageScreen';
import { getPublicInfoPage } from '../features/public/publicContentRuntime';
import CenteredLoader from '../components/ui/CenteredLoader';
import AppShell from '../components/layout/AppShell';
import GlobalFeedbackLayer from '../components/ui/GlobalFeedbackLayer';
import NetworkStatusBanner from '../components/system/NetworkStatusBanner';
import ScreenCrashBoundary from '../components/system/ScreenCrashBoundary';
import RuntimeFallbackScreen from '../components/system/RuntimeFallbackScreen';
import ConsentBanner from '../components/consent/ConsentBanner';

import {
  useAuthError,
  useAuthLoading,
  useAuthReady,
  useAuthUser,
  useInitAuthAction,
  useLoginWithGoogleAction,
} from '../stores/authStore.selectors';
import {
  useClearProfileAction,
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

const OnboardingFlowScreen = lazy(() =>
  import('../features/profile/OnboardingFlowScreen')
);

export default function App() {
  useMobileViewportHardening();

  const [loginBusy, setLoginBusy] = useState(false);

  const user = useAuthUser();
  const authLoading = useAuthLoading();
  const authReady = useAuthReady();
  const initAuth = useInitAuthAction();
  const loginWithGoogle = useLoginWithGoogleAction();
  const authError = useAuthError();

  const profile = useProfileRecord();
  const loadProfile = useLoadProfileAction();
  const clearProfile = useClearProfileAction();

  const loadActiveTarget = useLoadActiveTargetAction();
  const clearTarget = useClearTargetAction();

  const templates = useTemplates();
  const loadTemplates = useLoadTemplatesAction();
  const clearTemplates = useClearTemplatesAction();

  const loadDaySummary = useLoadDaySummaryAction();
  const loadDayEntries = useLoadDayEntriesAction();
  const reconcileAutoLogs = useReconcileAutoLogsAction();
  const clearDailyLog = useClearDailyLogAction();

  const activeTab = useActiveTab();
  const moreContextScreen = useMoreContextScreen();
  const setActiveTab = useSetActiveTabAction();
  const theme = useTheme();
  const openMoreContextScreen = useOpenMoreContextScreenAction();
  const resetMoreContextScreen = useResetMoreContextScreenAction();
  const setPublicScreen = useSetPublicScreenAction();
  const resetPublicScreen = useResetPublicScreenAction();
  const resetUi = useResetUiAction();

  const plan = usePlanKey();
  const billingReady = useBillingReady();
  const resetBilling = useResetBillingAction();
  const refreshBillingSnapshot = useRefreshBillingSnapshotAction();
  const autoLogEnabled = useFeatureAllowed(featureKeys.autoLog);
  const historyDaysLimit = useUsageLimit(featureKeys.unlimitedHistory);

  const blockingRuntimeIssue = useBlockingRuntimeIssue();
  const bootstrapRetryToken = useBootstrapRetryToken();
  const clearBlockingRuntimeIssue = useClearBlockingRuntimeIssueAction();
  const requestBootstrapRetry = useRequestBootstrapRetryAction();

  const userId = user?.uid || '';
  const isOnboardingComplete = Boolean(profile?.onboardingCompleted);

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

  const premiumUpgradeStatus = useStripeSuccessPoller({
    authReady,
    search,
    userId,
    refreshBillingSnapshot,
    syncBrowserLocation,
  });

  useAnalyticsContext({
    pathname,
    theme,
    userId,
    plan,
    authReady,
  });

  useDocumentMetadata(pathname);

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
    bootstrapRetryToken,
  });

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

  function renderPublicContent(screenKey) {
    // /login → focused sign-in view
    if (screenKey === 'login') {
      return (
        <LoginScreen
          loading={loginBusy}
          authError={authError}
          onNavigate={navigatePublicScreen}
          onLogin={handleLogin}
        />
      );
    }

    // Legal pages — no action button; Sign in is always in the chrome header
    if (screenKey === 'terms') {
      return <TermsScreen />;
    }

    if (screenKey === 'privacy') {
      return <PrivacyScreen />;
    }

    // Info pages — no action button
    const infoPage = screenKey ? getPublicInfoPage(screenKey) : null;

    if (infoPage) {
      return <InfoPageScreen page={infoPage} />;
    }

    if (screenKey === 'features') {
      return (
        <FeaturesScreen
          onNavigateToLogin={() => navigatePublicScreen('/login')}
          onNavigateToPricing={() => navigatePublicScreen('/pricing')}
        />
      );
    }

    if (screenKey === 'pricing') {
      return (
        <PricingScreen
          onNavigateToLogin={() => navigatePublicScreen('/login')}
          onNavigateToFeatures={() => navigatePublicScreen('/features')}
        />
      );
    }

    // Root / → full landing page
    return (
      <LandingScreen
        onNavigateToLogin={() => navigatePublicScreen('/login')}
        onNavigateToFeatures={() => navigatePublicScreen('/features')}
        onNavigateToPricing={() => navigatePublicScreen('/pricing')}
      />
    );
  }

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

  if (!authReady || authLoading || appBootstrapping) {
    return (
      <>
        <CenteredLoader fullScreen />
        <NetworkStatusBanner />
        <GlobalFeedbackLayer />
        <ConsentBanner />
      </>
    );
  }

  if (!user) {
    const activePublicScreen = pathnamePublicScreen;

    const publicBoundaryName =
      activePublicScreen === 'terms'    ? 'terms_screen'    :
      activePublicScreen === 'privacy'  ? 'privacy_screen'  :
      activePublicScreen === 'login'    ? 'login_screen'    :
      activePublicScreen                ? `public_info_${activePublicScreen}` :
      'landing_screen';

    const publicBoundaryTitle =
      activePublicScreen === 'terms'   ? 'Terms could not be displayed'          :
      activePublicScreen === 'privacy' ? 'Privacy policy could not be displayed' :
      activePublicScreen === 'login'   ? 'Sign-in screen failed to load'         :
      activePublicScreen               ? 'Page could not be displayed'           :
      'Page failed to load';

    const publicBoundaryDescription =
      !activePublicScreen || activePublicScreen === 'login'
        ? 'Try again to continue into fitmacros.'
        : 'The page failed unexpectedly. Try again.';

    return (
      <>
        <ScreenCrashBoundary
          boundaryName={publicBoundaryName}
          resetKeys={[pathname, loginBusy, activePublicScreen]}
          title={publicBoundaryTitle}
          description={publicBoundaryDescription}
        >
          <PublicChrome onNavigate={navigatePublicScreen} currentPath={pathname}>
            {renderPublicContent(activePublicScreen)}
          </PublicChrome>
        </ScreenCrashBoundary>
        <NetworkStatusBanner />
        <GlobalFeedbackLayer />
        <ConsentBanner />
      </>
    );
  }

  if (!isOnboardingComplete) {
    return (
      <>
        <ScreenCrashBoundary
          boundaryName="profile_onboarding"
          resetKeys={[pathname, userId]}
          title="Profile setup screen failed to load"
          description="Try again to continue setting up your account."
        >
          <Suspense fallback={<CenteredLoader fullScreen={false} minHeight={220} />}>
            <OnboardingFlowScreen />
          </Suspense>
        </ScreenCrashBoundary>
        <NetworkStatusBanner />
        <GlobalFeedbackLayer />
        <ConsentBanner />
      </>
    );
  }

  return (
    <>
      <ScreenCrashBoundary
        boundaryName={`app_shell_${activeTab}`}
        resetKeys={[pathname, activeTab]}
        title="This screen ran into a problem"
        description="Try again to reopen this screen. The rest of your app session is still protected."
      >
        <AppShell />
      </ScreenCrashBoundary>
      <NetworkStatusBanner />

      {premiumUpgradeStatus === 'polling' ? (
        <div style={upgradeBannerStyle} role="status" aria-live="polite">
          Activating Premium… We are syncing your upgrade now.
        </div>
      ) : null}

      {premiumUpgradeStatus === 'timeout' ? (
        <div style={upgradeBannerWarningStyle} role="status" aria-live="polite">
          We are still waiting for premium access to finish syncing. Your purchase may take a moment to appear.
        </div>
      ) : null}

      {premiumUpgradeStatus === 'error' ? (
        <div style={upgradeBannerErrorStyle} role="alert">
          We could not verify your premium upgrade right now. Please refresh in a moment.
        </div>
      ) : null}

      <GlobalFeedbackLayer />
      <ConsentBanner />
    </>
  );
}

const upgradeBannerStyle = {
  margin: '0 16px 12px',
  padding: '12px 14px',
  borderRadius: 'var(--radius-lg)',
  border: '1px solid color-mix(in srgb, var(--accent) 18%, var(--divider))',
  background: 'color-mix(in srgb, var(--accent-soft) 58%, var(--surface-strong) 42%)',
  color: 'var(--text-primary)',
  fontSize: 'var(--text-sm)',
  fontWeight: 700,
};

const upgradeBannerWarningStyle = {
  ...upgradeBannerStyle,
  border: '1px solid color-mix(in srgb, var(--warning) 22%, var(--divider))',
  background: 'color-mix(in srgb, var(--warning) 10%, var(--surface-strong) 90%)',
};

const upgradeBannerErrorStyle = {
  ...upgradeBannerStyle,
  border: '1px solid color-mix(in srgb, var(--danger) 22%, var(--divider))',
  background: 'color-mix(in srgb, var(--danger) 10%, var(--surface-strong) 90%)',
};
