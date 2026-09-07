import type { PropsWithChildren } from 'react';

import RouteGroupShell from './RouteGroupShell';

export default function AuthRouteShell({ children }: PropsWithChildren) {
  return <RouteGroupShell kind="auth">{children}</RouteGroupShell>;
}
