import { StyleSheet, Text, View } from 'react-native';

import RouteSeo from '@/web/seo/RouteSeo';

import type { RouteShellKind } from './shells/routeShellTypes';

type RoutePlaceholderProps = {
  path: string;
  shell: RouteShellKind;
};

export default function RoutePlaceholder({ path, shell }: RoutePlaceholderProps) {
  return (
    <>
      <RouteSeo path={path} />
      <View style={styles.container}>
        <Text accessibilityRole="header" style={styles.brand}>
          fitmacros
        </Text>
        <Text style={styles.title}>Universal route foundation</Text>
        <Text style={styles.path}>{path}</Text>
        <Text style={styles.detail}>
          Phase 1F preserves the {shell} route contract in Expo Router. Product UI remains on the legacy/reference implementation until its authorized migration phase.
        </Text>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  brand: {
    fontSize: 28,
    fontWeight: '700',
  },
  container: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  detail: {
    fontSize: 13,
    marginTop: 10,
    maxWidth: 520,
    textAlign: 'center',
  },
  path: {
    fontFamily: 'monospace',
    fontSize: 14,
    marginTop: 10,
  },
  title: {
    fontSize: 16,
    marginTop: 12,
  },
});
