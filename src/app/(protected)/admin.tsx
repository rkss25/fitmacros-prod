import AuthenticatedFeatureRouteScreen from '@/features/protected/universal/AuthenticatedFeatureRouteScreen';

export default function AdminRoute() {
  return <AuthenticatedFeatureRouteScreen path="/admin" />;
}
