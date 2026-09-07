import { Slot } from 'expo-router';

import AuthRouteBoundary from '@/navigation/auth/AuthRouteBoundary';
import RouteGroupShell from '@/navigation/shells/RouteGroupShell';

export default function ProtectedLayout() {
  return (
    <RouteGroupShell kind="protected">
      <AuthRouteBoundary kind="protected">
        <Slot />
      </AuthRouteBoundary>
    </RouteGroupShell>
  );
}
