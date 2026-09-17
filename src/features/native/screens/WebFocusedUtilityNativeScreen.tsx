import { Linking, StyleSheet } from 'react-native';
import { Button, Card, FormScrollView, Text } from '@/components/primitives';
import { mobileLayoutTokens, spacingTokens } from '@/design/tokens';

export default function WebFocusedUtilityNativeScreen({ kind }: { kind: 'admin' | 'wiki' }) {
  const admin = kind === 'admin';
  const title = admin ? 'Admin' : 'Wiki';
  const url = `https://fitmacros.app/${kind}`;
  return (
    <FormScrollView contentContainerStyle={styles.content}>
      <Card variant="emphasis" style={styles.stack}>
        <Text variant="sectionHeading">Open {title} in your browser</Text>
        <Text variant="rowDetail" tone="secondary">This fitmacros workspace is available on the web.</Text>
        <Button onPress={() => void Linking.openURL(url)}>Open {title}</Button>
      </Card>
    </FormScrollView>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacingTokens.xl, paddingHorizontal: mobileLayoutTokens.pageGutter, paddingTop: spacingTokens.lg, paddingBottom: spacingTokens.xxl * 2 },
  stack: { gap: spacingTokens.md },
});
