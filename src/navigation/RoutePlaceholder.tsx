import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button, Text } from '@/components/primitives';
import { spacingTokens } from '@/design/tokens';
import RouteSeo from '@/web/seo/RouteSeo';

import type { RouteShellKind } from './shells/routeShellTypes';

type RoutePlaceholderProps = {
  path: string;
  shell: RouteShellKind;
};

export default function RoutePlaceholder({ path }: RoutePlaceholderProps) {
  return (
    <>
      <RouteSeo path={path} />
      <View style={styles.container}>
        <Text variant="label" tone="accent">fitmacros</Text>
        <Text accessibilityRole="header" variant="screenTitle">Page not found</Text>
        <Text tone="secondary" style={styles.detail}>
          The page you're looking for isn't available.
        </Text>
        <Button accessibilityLabel="Go to fitmacros home" onPress={() => router.replace('/')}>
          Go home
        </Button>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flex: 1,
    gap: spacingTokens.md,
    justifyContent: 'center',
    padding: spacingTokens.xxl,
  },
  detail: {
    maxWidth: 520,
    textAlign: 'center',
  },
});
