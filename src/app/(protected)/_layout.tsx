import { Slot } from 'expo-router';

import RouteGroupShell from '@/navigation/shells/RouteGroupShell';

export default function ProtectedLayout() {
  return (
    <RouteGroupShell kind="protected">
      <Slot />
    </RouteGroupShell>
  );
}
