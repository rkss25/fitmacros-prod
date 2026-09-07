import { ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Badge, Button, Card, Text } from '@/components/primitives';
import { spacingTokens } from '@/design/tokens';
import { useFitmacrosTheme } from '@/design/ThemeProvider';
import RouteSeo from '@/web/seo/RouteSeo';

import {
  getAuthenticatedFeatureRouteDefinition,
  PHASE1I_REQUIREMENT_LABELS,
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
      <ScrollView
        contentContainerStyle={styles.content}
        style={[styles.root, { backgroundColor: theme.colors.systemBackground }]}
      >
        <Card style={styles.card}>
          <View style={styles.header}>
            <Badge
              label={`Phase 1I · ${PHASE1I_REQUIREMENT_LABELS[route.requirement]}`}
              variant="accent"
            />
            <Text accessibilityRole="header" variant="screenTitle">{route.title}</Text>
            <Text tone="secondary">{route.description}</Text>
          </View>

          <Card variant="subtle" style={styles.statusCard}>
            <Text variant="sectionTitle">Native compile surface</Text>
            <Text tone="secondary" variant="bodySmall">
              Phase 1I restores protected-feature parity on Expo web while this native-rendered route stays browser-free and compile-safe. Native navigation, sheets, keyboard behavior, gestures, charts, camera and provider-specific integrations are completed and polished in Phase 2.
            </Text>
          </Card>

          {showTodayAction || showProfileAction ? (
            <View accessibilityLabel="Feature navigation" style={styles.actions}>
              {showTodayAction ? (
                <Button
                  accessibilityLabel="Open Today"
                  onPress={() => router.push('/today' as never)}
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
      </ScrollView>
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
