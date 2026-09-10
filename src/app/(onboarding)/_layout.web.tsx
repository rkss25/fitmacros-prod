import { Slot } from 'expo-router';

import AuthenticatedSessionRuntime from '@/features/protected/universal/AuthenticatedSessionRuntime.web';
import AuthRouteBoundary from '@/navigation/auth/AuthRouteBoundary';
import RouteGroupShell from '@/navigation/shells/RouteGroupShell';
import RouteSeo from '@/web/seo/RouteSeo';
import '@/styles/globals.css';

export default function OnboardingWebLayout() {
  return (
    <RouteGroupShell kind="onboarding">
      <RouteSeo path="/onboarding" />
      <AuthRouteBoundary kind="onboarding">
        <AuthenticatedSessionRuntime showNetworkBanner={false}>
          <Slot />
        </AuthenticatedSessionRuntime>
      </AuthRouteBoundary>
    </RouteGroupShell>
  );
}
