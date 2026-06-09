import AppShell from '../components/layout/AppShell';
import ScreenCrashBoundary from '../components/system/ScreenCrashBoundary';
import OnboardingFlowScreen from '../features/profile/OnboardingFlowScreen';
import { useIsOnboardingComplete, useProfileRecord } from '../stores/profileStore.selectors';


export default function AuthenticatedShell({
  isOnboardingComplete,
  pathname,
  userId,
  activeTab,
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
    </>
  );
}
