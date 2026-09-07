import type { ComponentType } from 'react';

import type { AuthenticatedFeatureRoutePath } from './protectedFeatureRegistry';

export type AuthenticatedFeatureRouteScreenProps = {
  path: AuthenticatedFeatureRoutePath;
};

declare const AuthenticatedFeatureRouteScreen: ComponentType<AuthenticatedFeatureRouteScreenProps>;

export default AuthenticatedFeatureRouteScreen;
