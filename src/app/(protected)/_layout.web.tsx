import { usePathname } from 'expo-router';

import AuthenticatedFeatureRuntime from '@/features/protected/universal/AuthenticatedFeatureRuntime.web';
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
        <AuthenticatedFeatureRuntime />
      </AuthRouteBoundary>
    </RouteGroupShell>
  );
}
