import AuthenticatedFeatureRuntime from '@/features/protected/universal/AuthenticatedFeatureRuntime.web';
import AuthRouteBoundary from '@/navigation/auth/AuthRouteBoundary';
import RouteGroupShell from '@/navigation/shells/RouteGroupShell';
import '@/styles/globals.css';

export default function ProtectedWebLayout() {
  return (
    <RouteGroupShell kind="protected">
      <AuthRouteBoundary kind="protected">
        <AuthenticatedFeatureRuntime />
      </AuthRouteBoundary>
    </RouteGroupShell>
  );
}
