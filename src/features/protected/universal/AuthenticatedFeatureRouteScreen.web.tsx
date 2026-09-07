import '@/styles/globals.css';

import AuthenticatedFeatureRuntime from './AuthenticatedFeatureRuntime.web';
import type { AuthenticatedFeatureRoutePath } from './protectedFeatureRegistry';

type AuthenticatedFeatureRouteScreenProps = {
  path: AuthenticatedFeatureRoutePath;
};

export default function AuthenticatedFeatureRouteScreen({ path }: AuthenticatedFeatureRouteScreenProps) {
  return <AuthenticatedFeatureRuntime path={path} />;
}
