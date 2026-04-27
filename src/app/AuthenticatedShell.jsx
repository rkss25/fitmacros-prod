import AppShell from '../components/layout/AppShell';
import ScreenCrashBoundary from '../components/system/ScreenCrashBoundary';
import OnboardingFlowScreen from '../features/profile/OnboardingFlowScreen';
import { useIsOnboardingComplete } from '../stores/profileStore.selectors';

export default function AuthenticatedShell({
  isOnboardingComplete,
  pathname,
  userId,
  activeTab,
  premiumUpgradeStatus,
}) {
  const storeIsOnboardingComplete = useIsOnboardingComplete();
  const shouldShowAppShell = Boolean(isOnboardingComplete || storeIsOnboardingComplete);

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
