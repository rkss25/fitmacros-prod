import { Slot } from 'expo-router';

import AuthRouteBoundary from '@/navigation/auth/AuthRouteBoundary';
import RouteGroupShell from '@/navigation/shells/RouteGroupShell';

export default function OnboardingLayout() {
  return (
    <RouteGroupShell kind="onboarding">
      <AuthRouteBoundary kind="onboarding">
        <Slot />
      </AuthRouteBoundary>
    </RouteGroupShell>
  );
}
