import AuthenticatedFeatureRouteScreen from '@/features/protected/universal/AuthenticatedFeatureRouteScreen';

export default function InstallAppRoute() {
  return <AuthenticatedFeatureRouteScreen path="/install-app" />;
}
