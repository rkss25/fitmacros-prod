import { Suspense, lazy, useEffect, useMemo, useState } from 'react';

import LoginScreen from '../features/auth/LoginScreen';
import TermsScreen from '../features/legal/TermsScreen';
import PrivacyScreen from '../features/legal/PrivacyScreen';
import PublicChrome from '../components/layout/PublicChrome';
import InfoPageScreen from '../features/public/InfoPageScreen';
import { infoPages, publicPathToInfoPageKey } from '../features/public/infoPages';
import CenteredLoader from '../components/ui/CenteredLoader';
import Button from '../components/ui/Button';
import AppShell from '../components/layout/AppShell';
import GlobalFeedbackLayer from '../components/ui/GlobalFeedbackLayer';
import NetworkStatusBanner from '../components/system/NetworkStatusBanner';
import ScreenCrashBoundary from '../components/system/ScreenCrashBoundary';

import { useAuthStore } from '../stores/authStore';
import { useProfileStore } from '../stores/profileStore';
import { useTargetStore } from '../stores/targetStore';
import { useTemplateStore } from '../stores/templateStore';
import { useDailyLogStore } from '../stores/dailyLogStore';
import { useUiStore } from '../stores/uiStore';
import { useBillingStore } from '../stores/billingStore';
import { createAsyncGuard } from '../lib/react/asyncGuards';
import {
  setAnalyticsUserContext,
  trackEvent,
} from '../lib/observability/analytics';
import { analyticsEvents } from '../lib/observability/eventCatalog';
import { reportError } from '../lib/observability/errorReporter';
import { captureReleaseReadinessSnapshot } from '../lib/observability/releaseReadiness';
import { captureStartupDiagnostics } from '../lib/observability/startupDiagnostics';
import { captureOperationalReadiness } from '../lib/observability/operationalReadiness';
import useMobileViewportHardening from '../lib/hooks/useMobileViewportHardening';

const ProfileScreen = lazy(() => import('../features/profile/ProfileScreen'));

const publicRouteMap = {
  '/terms': 'terms',
  '/privacy': 'privacy',
  ...publicPathToInfoPageKey,
};

function readBrowserLocation() {
  return {
    pathname: window.location.pathname,
    search: window.location.search,
  };
}

export default function App() {
  useMobileViewportHardening();

  const [loginBusy, setLoginBusy] = useState(false);
  const [appBootstrapping, setAppBootstrapping] = useState(true);
  const [browserLocation, setBrowserLocation] = useState(readBrowserLocation);

  const { pathname, search } = browserLocation;

  const user = useAuthStore((state) => state.user);
  const authLoading = useAuthStore((state) => state.authLoading);
  const authReady = useAuthStore((state) => state.authReady);
  const authRedirectPending = useAuthStore((state) => state.authRedirectPending);
  const initAuth = useAuthStore((state) => state.initAuth);
  const loginWithGoogle = useAuthStore((state) => state.loginWithGoogle);
  const authError = useAuthStore((state) => state.authError);

  const profile = useProfileStore((state) => state.profile);
  const loadProfile = useProfileStore((state) => state.loadProfile);
  const clearProfile = useProfileStore((state) => state.clearProfile);

  const loadActiveTarget = useTargetStore((state) => state.loadActiveTarget);
  const clearTarget = useTargetStore((state) => state.clearTarget);

  const templates = useTemplateStore((state) => state.templates);
  const loadTemplates = useTemplateStore((state) => state.loadTemplates);
  const clearTemplates = useTemplateStore((state) => state.clearTemplates);

  const loadDaySummary = useDailyLogStore((state) => state.loadDaySummary);
  const loadDayEntries = useDailyLogStore((state) => state.loadDayEntries);
  const reconcileAutoLogs = useDailyLogStore(
    (state) => state.reconcileAutoLogs
  );
  const clearDailyLog = useDailyLogStore((state) => state.clearDailyLog);

  const activeTab = useUiStore((state) => state.activeTab);
  const resetUi = useUiStore((state) => state.resetUi);
  const theme = useUiStore((state) => state.theme);
  const openMoreContextScreen = useUiStore((state) => state.openMoreContextScreen);
  const setPublicScreen = useUiStore((state) => state.setPublicScreen);
  const resetPublicScreen = useUiStore((state) => state.resetPublicScreen);

  const plan = useBillingStore((state) => state.plan);
  const billingReady = useBillingStore((state) => state.billingReady);
  const resetBilling = useBillingStore((state) => state.resetBilling);
  const refreshBillingSnapshot = useBillingStore(
    (state) => state.refreshBillingSnapshot
  );

  const isOnboardingComplete = Boolean(profile?.onboardingCompleted);

  const stripeCheckoutSuccess =
    new URLSearchParams(search).get('stripe') === 'checkout-success';

  const pathnamePublicScreen = useMemo(() => {
    return publicRouteMap[pathname] || null;
  }, [pathname]);

  useEffect(() => {
    function handlePopState() {
      setBrowserLocation(readBrowserLocation());
    }

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  useEffect(() => {
    if (!authReady) {
      return;
    }

    if (!user?.uid) {
      setPublicScreen(pathnamePublicScreen);
      return;
    }

    resetPublicScreen();

    const nextScreen = pathnamePublicScreen;
    if (!nextScreen) {
      return;
    }

    openMoreContextScreen(nextScreen);
    window.history.replaceState({}, '', '/');
    setBrowserLocation(readBrowserLocation());
  }, [
    authReady,
    user?.uid,
    pathnamePublicScreen,
    openMoreContextScreen,
    resetPublicScreen,
    setPublicScreen,
  ]);

  useEffect(() => {
    if (!stripeCheckoutSuccess || !authReady || !user?.uid) {
      return;
    }

    let disposed = false;
    let attempts = 0;
    const maxAttempts = 12;

    async function verifyPremiumUpgrade() {
      attempts += 1;
      const nextSubscription = await refreshBillingSnapshot(user.uid);

      if (disposed) {
        return;
      }

      if (nextSubscription?.plan === 'premium' || attempts >= maxAttempts) {
        const nextUrl = new URL(window.location.href);
        nextUrl.searchParams.delete('stripe');
        window.history.replaceState(
          {},
          '',
          `${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`
        );
        setBrowserLocation(readBrowserLocation());
        return;
      }

      window.setTimeout(() => {
        void verifyPremiumUpgrade();
      }, 2500);
    }

    void verifyPremiumUpgrade();

    return () => {
      disposed = true;
    };
  }, [authReady, refreshBillingSnapshot, stripeCheckoutSuccess, user?.uid]);

  useEffect(() => {
    trackEvent(analyticsEvents.appOpened, {
      pathname,
    });
  }, [pathname]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    trackEvent(analyticsEvents.pageViewed, {
      pathname,
      authenticated: Boolean(user?.uid),
    });
  }, [pathname, user?.uid]);

  useEffect(() => {
    if (user?.uid) {
      setAnalyticsUserContext({
        userId: user.uid,
        plan,
      });
      return;
    }

    setAnalyticsUserContext({
      userId: null,
      plan,
    });
  }, [user?.uid, plan]);

  useEffect(() => {
    if (!authReady) {
      return;
    }

    const startupContext = {
      authenticated: Boolean(user?.uid),
      pathname,
    };

    captureReleaseReadinessSnapshot(startupContext);
    captureStartupDiagnostics(startupContext);
    captureOperationalReadiness(startupContext);
  }, [authReady, user?.uid, pathname]);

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

      if (!user?.uid) {
        guard.run(() => {
          clearProfile();
          clearTarget();
          clearTemplates();
          clearDailyLog();
          resetUi();
          resetBilling();
          setAppBootstrapping(false);
        });
        return;
      }

      guard.run(() => {
        setAppBootstrapping(true);
      });

      try {
        await Promise.all([
          loadProfile(user.uid),
          loadActiveTarget(user.uid),
          loadTemplates(user.uid),
          loadDaySummary(user.uid),
          loadDayEntries(user.uid),
        ]);

        if (!guard.isActive()) {
          return;
        }

        trackEvent(analyticsEvents.appBootstrapped, {
          authenticated: true,
          pathname,
        });
      } catch (error) {
        if (!guard.isActive()) {
          return;
        }

        reportError(error, {
          area: 'app',
          action: 'bootstrap_data',
        });
      } finally {
        guard.run(() => {
          setAppBootstrapping(false);
        });
      }
    }

    bootstrapData();

    return () => {
      guard.dispose();
    };
  }, [
    authReady,
    user,
    pathname,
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
  ]);

  useEffect(() => {
    if (
      !authReady ||
      appBootstrapping ||
      !billingReady ||
      !user?.uid ||
      !profile
    ) {
      return;
    }

    void reconcileAutoLogs(user.uid, {
      profile,
      templates,
      isPremium: plan === 'premium',
    });
  }, [
    authReady,
    appBootstrapping,
    billingReady,
    user?.uid,
    profile,
    templates,
    plan,
    reconcileAutoLogs,
  ]);

  function navigatePublicScreen(nextPath) {
    if (nextPath === pathname) {
      return;
    }

    window.history.pushState({}, '', nextPath);
    setBrowserLocation(readBrowserLocation());
  }

  function renderPublicContent(screenKey) {
    const loginAction = screenKey ? (
      <Button
        variant="secondary"
        onClick={() => navigatePublicScreen('/')}
        noPressEffect
      >
        Login
      </Button>
    ) : null;

    if (screenKey === 'terms') {
      return <TermsScreen action={loginAction} />;
    }

    if (screenKey === 'privacy') {
      return <PrivacyScreen action={loginAction} />;
    }

    if (screenKey && infoPages[screenKey]) {
      return <InfoPageScreen page={infoPages[screenKey]} action={loginAction} />;
    }

    return (
      <LoginScreen
        embedded
        loading={loginBusy}
        authError={authError}
        onNavigate={navigatePublicScreen}
        onLogin={async () => {
          try {
            setLoginBusy(true);
            await loginWithGoogle();
          } catch (error) {
            reportError(error, {
              area: 'auth',
              action: 'login_with_google',
            });
          } finally {
            setLoginBusy(false);
          }
        }}
      />
    );
  }

  if (!authReady || authLoading || authRedirectPending || appBootstrapping) {
    return (
      <>
        <CenteredLoader fullScreen />
        <NetworkStatusBanner />
        <GlobalFeedbackLayer />
      </>
    );
  }

  if (!user) {
    const activePublicScreen = pathnamePublicScreen;

    const publicBoundaryName = activePublicScreen
      ? activePublicScreen === 'terms' || activePublicScreen === 'privacy'
        ? `${activePublicScreen}_screen`
        : `public_info_${activePublicScreen}`
      : 'login_screen';

    const publicBoundaryTitle = activePublicScreen
      ? activePublicScreen === 'terms'
        ? 'Terms could not be displayed'
        : activePublicScreen === 'privacy'
          ? 'Privacy policy could not be displayed'
          : 'Page could not be displayed'
      : 'Login screen failed to load';

    const publicBoundaryDescription = activePublicScreen
      ? 'The page failed unexpectedly. Try again.'
      : 'Try again to continue into fitmacros.';

    return (
      <>
        <ScreenCrashBoundary
          boundaryName={publicBoundaryName}
          resetKeys={[pathname, loginBusy, activePublicScreen]}
          title={publicBoundaryTitle}
          description={publicBoundaryDescription}
        >
          <PublicChrome onNavigate={navigatePublicScreen}>
            {renderPublicContent(activePublicScreen)}
          </PublicChrome>
        </ScreenCrashBoundary>
        <NetworkStatusBanner />
        <GlobalFeedbackLayer />
      </>
    );
  }

  if (!isOnboardingComplete) {
    return (
      <>
        <div style={onboardingShellStyle}>
          <div style={onboardingInnerStyle}>
            <div style={brandWrapStyle}>
              <div style={brandEyebrowStyle}>fitmacros</div>
              <div style={brandTitleStyle}>
                Set up your plan once, see the impact live.
              </div>
              <div style={brandSubtitleStyle}>
                Complete your profile and daily targets in one compact flow.
                Your calculated references stay visible while you edit.
              </div>
            </div>

            <ScreenCrashBoundary
              boundaryName="profile_onboarding"
              resetKeys={[pathname, user?.uid]}
              title="Profile setup screen failed to load"
              description="Try again to continue setting up your account."
            >
              <Suspense
                fallback={<CenteredLoader fullScreen={false} minHeight={220} />}
              >
                <ProfileScreen mode="onboarding" />
              </Suspense>
            </ScreenCrashBoundary>
          </div>
        </div>
        <NetworkStatusBanner />
        <GlobalFeedbackLayer />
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
      <GlobalFeedbackLayer />
    </>
  );
}



const onboardingShellStyle = {
  height: 'var(--app-height)',
  minHeight: 'var(--app-height)',
  maxHeight: 'var(--app-height)',
  background: 'var(--bg)',
  color: 'var(--text)',
  display: 'flex',
  justifyContent: 'center',
  overflowY: 'auto',
  overflowX: 'hidden',
  WebkitOverflowScrolling: 'touch',
  overscrollBehaviorY: 'contain',
  touchAction: 'pan-y pinch-zoom',
  padding:
    'max(24px, var(--safe-area-top)) max(16px, var(--safe-area-right)) max(calc(var(--keyboard-inset-height) + 20px), 32px, var(--safe-area-bottom)) max(16px, var(--safe-area-left))',
  boxSizing: 'border-box',
};

const onboardingInnerStyle = {
  width: '100%',
  maxWidth: 860,
  display: 'grid',
  gap: 'var(--space-4)',
  alignContent: 'start',
  minHeight: 'fit-content',
};

const brandWrapStyle = {
  display: 'grid',
  gap: 4,
  paddingTop: 2,
};

const brandEyebrowStyle = {
  fontSize: '10px',
  fontWeight: 700,
  lineHeight: 1.2,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--text-soft)',
};

const brandTitleStyle = {
  fontSize: '14px',
  lineHeight: 1.2,
  fontWeight: 700,
  color: 'var(--text)',
};

const brandSubtitleStyle = {
  fontSize: '11px',
  color: 'var(--text-muted)',
  lineHeight: 1.45,
  maxWidth: 680,
};
