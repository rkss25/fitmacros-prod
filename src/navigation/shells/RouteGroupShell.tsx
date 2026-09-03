import type { PropsWithChildren } from 'react';

import PlatformRouteShell from './PlatformRouteShell';
import type { RouteShellKind } from './routeShellTypes';

type RouteGroupShellProps = PropsWithChildren<{
  kind: RouteShellKind;
}>;

export default function RouteGroupShell({ children, kind }: RouteGroupShellProps) {
  return <PlatformRouteShell kind={kind}>{children}</PlatformRouteShell>;
}
