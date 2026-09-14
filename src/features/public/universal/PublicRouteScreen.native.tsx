import { Linking, ScrollView, StyleSheet, View } from 'react-native';

import { Button, Text } from '@/components/primitives';
import { spacingTokens } from '@/design/tokens';
import { useFitmacrosTheme } from '@/design/ThemeProvider';
import DeleteAccountNativeScreen from '@/features/account/DeleteAccountNativeScreen';
import { getArticleBySlug } from '@/features/public/articles/articleRegistry';
import { getSeoRoute } from '@/web/seo/routeManifest';
import RouteSeo from '@/web/seo/RouteSeo';

type PublicRouteScreenProps = {
  path: string;
};

export default function PublicRouteScreen({ path }: PublicRouteScreenProps) {
  const theme = useFitmacrosTheme();

  if (path === '/delete-account') {
    return <DeleteAccountNativeScreen />;
  }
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
            View the full public page on fitmacros.app.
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
