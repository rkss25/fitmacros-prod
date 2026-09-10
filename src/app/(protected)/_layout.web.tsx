import { Slot, usePathname } from 'expo-router';

import AuthenticatedSessionRuntime from '@/features/protected/universal/AuthenticatedSessionRuntime.web';
import AuthenticatedWebShell from '@/features/protected/universal/AuthenticatedWebShell.web';
import AuthRouteBoundary from '@/navigation/auth/AuthRouteBoundary';
import RouteGroupShell from '@/navigation/shells/RouteGroupShell';
import RouteSeo from '@/web/seo/RouteSeo';
import '@/styles/globals.css';

export default function ProtectedWebLayout() {
  const pathname = usePathname() || '/today';

  return (
    <RouteGroupShell kind="protected">
      <RouteSeo path={pathname} />
      <AuthRouteBoundary kind="protected">
        <AuthenticatedSessionRuntime>
          <AuthenticatedWebShell>
            <Slot />
          </AuthenticatedWebShell>
        </AuthenticatedSessionRuntime>
      </AuthRouteBoundary>
    </RouteGroupShell>
  );
}
