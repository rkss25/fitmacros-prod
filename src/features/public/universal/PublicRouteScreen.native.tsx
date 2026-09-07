import { Linking, ScrollView, StyleSheet, View } from 'react-native';

import { Button, Text } from '@/components/primitives';
import { spacingTokens } from '@/design/tokens';
import { useFitmacrosTheme } from '@/design/ThemeProvider';
import { getArticleBySlug } from '@/features/public/articles/articleRegistry';
import { getSeoRoute } from '@/legacy-app/seo/routeManifest';
import RouteSeo from '@/web/seo/RouteSeo';

type PublicRouteScreenProps = {
  path: string;
};

export default function PublicRouteScreen({ path }: PublicRouteScreenProps) {
  const theme = useFitmacrosTheme();
  const article = path.startsWith('/articles/')
    ? getArticleBySlug(path.slice('/articles/'.length))
    : null;
  const metadata = getSeoRoute(path);
  const title = article?.title || metadata?.title?.replace(/ - fitmacros$/i, '') || 'fitmacros';
  const description = article?.excerpt || metadata?.description || 'fitmacros public information.';

  return (
    <>
      <RouteSeo path={path} />
      <ScrollView
        contentContainerStyle={styles.content}
        style={[styles.root, { backgroundColor: theme.colors.systemBackground }]}
      >
        <View style={styles.stack}>
          <Text variant="label" tone="accent">fitmacros</Text>
          <Text accessibilityRole="header" variant="metric">{title}</Text>
          <Text tone="secondary">{description}</Text>
          {article?.introduction?.map((paragraph: string) => (
            <Text key={paragraph} tone="secondary">{paragraph}</Text>
          ))}
          <Text variant="bodySmall" tone="muted">
            Phase 1G keeps the canonical public website on Expo static web output. Native public-marketing presentation remains intentionally lightweight; store-ready native navigation and link handling are completed in Phase 2.
          </Text>
          <Button
            accessibilityLabel="Open this page on fitmacros.app"
            onPress={() => { void Linking.openURL(`https://fitmacros.app${path}`); }}
          >
            Open on fitmacros.app
          </Button>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    padding: spacingTokens.xxl,
  },
  stack: {
    alignSelf: 'center',
    gap: spacingTokens.lg,
    maxWidth: 720,
    width: '100%',
  },
});
