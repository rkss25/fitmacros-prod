import { Suspense, lazy } from 'react';

import AppShell from '../components/layout/AppShell';
import CenteredLoader from '../components/ui/CenteredLoader';
import ScreenCrashBoundary from '../components/system/ScreenCrashBoundary';

const OnboardingFlowScreen = lazy(() =>
  import('../features/profile/OnboardingFlowScreen')
);

export default function AuthenticatedShell({
  isOnboardingComplete,
  pathname,
  userId,
  activeTab,
  premiumUpgradeStatus,
}) {
  if (!isOnboardingComplete) {
    return (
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

// FILE: /src/app/AuthenticatedShell.jsx
