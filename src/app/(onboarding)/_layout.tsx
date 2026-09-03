import { Slot } from 'expo-router';

import RouteGroupShell from '@/navigation/shells/RouteGroupShell';

export default function OnboardingLayout() {
  return (
    <RouteGroupShell kind="onboarding">
      <Slot />
    </RouteGroupShell>
  );
}
