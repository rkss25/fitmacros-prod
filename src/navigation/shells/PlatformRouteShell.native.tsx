import type { PropsWithChildren } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { RouteShellKind } from './routeShellTypes';

type PlatformRouteShellProps = PropsWithChildren<{
  kind: RouteShellKind;
}>;

export default function PlatformRouteShell({ children }: PlatformRouteShellProps) {
  return <SafeAreaView style={styles.root}>{children}</SafeAreaView>;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
