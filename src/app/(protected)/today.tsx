import AuthenticatedFeatureRouteScreen from '@/features/protected/universal/AuthenticatedFeatureRouteScreen';

export default function TodayRoute() {
  return <AuthenticatedFeatureRouteScreen path="/today" />;
}
