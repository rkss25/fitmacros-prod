import { Slot } from 'expo-router';

import AuthRouteBoundary from '@/navigation/auth/AuthRouteBoundary';
import AuthRouteShell from '@/navigation/shells/AuthRouteShell';

export default function AuthLayout() {
  return (
    <AuthRouteShell>
      <AuthRouteBoundary kind="auth">
        <Slot />
      </AuthRouteBoundary>
    </AuthRouteShell>
  );
}
