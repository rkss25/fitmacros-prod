import AppShell from '../components/layout/AppShell';
import { ADMIN_ROUTE } from './routes.config';
import ScreenCrashBoundary from '../components/system/ScreenCrashBoundary';
import OnboardingFlowScreen from '../features/profile/OnboardingFlowScreen';
import AdminScreen from '../features/admin/AdminScreen';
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

  if (pathname === ADMIN_ROUTE || activeTab === 'admin') {
    return (
      <ScreenCrashBoundary
        boundaryName="admin_screen"
        resetKeys={[pathname, activeTab, userId]}
        title="Admin screen failed to load"
        description="Try again to reopen admin tools. Your app session is still protected."
      >
        <AdminScreen />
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
