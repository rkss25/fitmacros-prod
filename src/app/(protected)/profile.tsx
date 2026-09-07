import AuthenticatedFeatureRouteScreen from '@/features/protected/universal/AuthenticatedFeatureRouteScreen';

export default function ProfileRoute() {
  return <AuthenticatedFeatureRouteScreen path="/profile" />;
}
