import AuthenticatedFeatureRouteScreen from '@/features/protected/universal/AuthenticatedFeatureRouteScreen';

export default function MealsRoute() {
  return <AuthenticatedFeatureRouteScreen path="/meals" />;
}
