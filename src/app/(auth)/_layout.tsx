import { Slot } from 'expo-router';

import AuthRouteBoundary from '@/navigation/auth/AuthRouteBoundary';
import AuthRouteShell from '@/navigation/shells/AuthRouteShell';
import RouteSeo from '@/web/seo/RouteSeo';

export default function AuthLayout() {
  return (
    <AuthRouteShell>
      <RouteSeo path="/login" />
      <AuthRouteBoundary kind="auth">
        <Slot />
      </AuthRouteBoundary>
    </AuthRouteShell>
  );
}
