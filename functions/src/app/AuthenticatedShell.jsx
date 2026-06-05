import AppShell from '../components/layout/AppShell';
import ScreenCrashBoundary from '../components/system/ScreenCrashBoundary';
import OnboardingFlowScreen from '../features/profile/OnboardingFlowScreen';
import { useIsOnboardingComplete, useProfileRecord } from '../stores/profileStore.selectors';

import styles from './AuthenticatedShell.module.css';

export default function AuthenticatedShell({
  isOnboardingComplete,
  pathname,
  userId,
  activeTab,
  premiumUpgradeStatus,
}) {
  const storeIsOnboardingComplete = useIsOnboardingComplete();
  const profileRecord = useProfileRecord();
  const shouldShowAppShell = Boolean(
    isOnboardingComplete ||
    storeIsOnboardingComplete ||
    profileRecord?.onboardingCompleted
  );

  if (!shouldShowAppShell) {
    return (
      <ScreenCrashBoundary
        boundaryName="profile_onboarding"
        resetKeys={[pathname, userId]}
        title="Profile setup screen failed to load"
        description="Try again to continue setting up your account."
      >
        <OnboardingFlowScreen />
      </ScreenCrashBoundary>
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
        <AppShell pathname={pathname} />
      </ScreenCrashBoundary>

      {premiumUpgradeStatus === 'polling' ? (
        <div className={styles.upgradeBanner} role="status" aria-live="polite">
          Activating Premium… We are syncing your upgrade now.
        </div>
      ) : null}

      {premiumUpgradeStatus === 'timeout' ? (
        <div className={[styles.upgradeBanner, styles.warning].join(' ')} role="status" aria-live="polite">
          We are still waiting for premium access to finish syncing. Your purchase may take a moment to appear.
        </div>
      ) : null}

      {premiumUpgradeStatus === 'error' ? (
        <div className={[styles.upgradeBanner, styles.error].join(' ')} role="alert">
          We could not verify your premium upgrade right now. Please refresh in a moment.
        </div>
      ) : null}
    </>
  );
}
