import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { VirtualizedScreenList } from '@/components/lists';
import { Button, Card, Text } from '@/components/primitives';
import { spacingTokens } from '@/design/tokens';
import { useFitmacrosTheme } from '@/design/ThemeProvider';
import RouteSeo from '@/web/seo/RouteSeo';

import {
  getAuthenticatedFeatureRouteDefinition,
  type AuthenticatedFeatureRoutePath,
} from './protectedFeatureRegistry';

type AuthenticatedFeatureRouteScreenProps = {
  path: AuthenticatedFeatureRoutePath;
};

export default function AuthenticatedFeatureRouteScreen({ path }: AuthenticatedFeatureRouteScreenProps) {
  const router = useRouter();
  const theme = useFitmacrosTheme();
  const route = getAuthenticatedFeatureRouteDefinition(path);

  if (!route) {
    return null;
  }

  const showTodayAction = path !== '/onboarding' && path !== '/today';
  const showProfileAction = path !== '/onboarding' && path !== '/profile';

  return (
    <>
      <RouteSeo path={path} />
      <VirtualizedScreenList
        contentContainerStyle={styles.content}
        data={[route]}
        keyExtractor={(item) => item.path}
        performanceProfile="screen"
        renderItem={({ item }) => (
          <Card style={styles.card}>
            <View style={styles.header}>
              <Text accessibilityRole="header" variant="screenTitle">{item.title}</Text>
              <Text tone="secondary">{item.description}</Text>
            </View>

            <Card variant="subtle" style={styles.statusCard}>
              <Text variant="sectionTitle">Unavailable right now</Text>
              <Text tone="secondary" variant="bodySmall">
                This fitmacros area is not available in the current native build. Try Today or Profile instead.
              </Text>
            </Card>

            {showTodayAction || showProfileAction ? (
              <View accessibilityLabel="Feature navigation" style={styles.actions}>
                {showTodayAction ? (
                  <Button
                    accessibilityLabel="Open Today"
                    onPress={() => router.navigate('/today' as never)}
                    variant="secondary"
                  >
                    Today
                  </Button>
                ) : null}
                {showProfileAction ? (
                  <Button
                    accessibilityLabel="Open Profile"
                    onPress={() => router.push('/profile' as never)}
                    variant="secondary"
                  >
                    Profile
                  </Button>
                ) : null}
              </View>
            ) : null}
          </Card>
        )}
        style={[styles.root, { backgroundColor: theme.colors.systemBackground }]}
      />
    </>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacingTokens.sm,
  },
  card: {
    gap: spacingTokens.lg,
    maxWidth: 720,
  },
  content: {
    alignItems: 'center',
    flexGrow: 1,
    padding: spacingTokens.page,
  },
  header: {
    gap: spacingTokens.md,
  },
  root: {
    flex: 1,
  },
  statusCard: {
    gap: spacingTokens.sm,
  },
});
