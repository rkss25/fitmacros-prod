import AuthenticatedFeatureRouteScreen from '@/features/protected/universal/AuthenticatedFeatureRouteScreen';

export default function WikiRoute() {
  return <AuthenticatedFeatureRouteScreen path="/wiki" />;
}
