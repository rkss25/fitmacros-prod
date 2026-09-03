import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';

import type { RouteShellKind } from './routeShellTypes';

type PlatformRouteShellProps = PropsWithChildren<{
  kind: RouteShellKind;
}>;

export default function PlatformRouteShell({ children }: PlatformRouteShellProps) {
  return <View style={styles.root}>{children}</View>;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
