import { Slot } from 'expo-router';

import RouteGroupShell from '@/navigation/shells/RouteGroupShell';

export default function AuthLayout() {
  return (
    <RouteGroupShell kind="auth">
      <Slot />
    </RouteGroupShell>
  );
}
