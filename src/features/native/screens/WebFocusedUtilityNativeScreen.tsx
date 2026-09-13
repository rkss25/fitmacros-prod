import { Linking, StyleSheet } from 'react-native';
import { Button, Card, FormScrollView, Text } from '@/components/primitives';
import { spacingTokens } from '@/design/tokens';
import { NativeScreenHeader } from '@/features/native/components/NativeScreenComponents';

export default function WebFocusedUtilityNativeScreen({ kind }: { kind: 'admin' | 'wiki' }) {
  const admin = kind === 'admin';
  const title = admin ? 'Admin' : 'Wiki';
  const url = `https://fitmacros.app/${kind}`;
  return (
    <FormScrollView contentContainerStyle={styles.content}>
      <NativeScreenHeader title={title} subtitle={admin ? 'Operational administration remains a web-focused surface.' : 'The full fitmacros knowledge surface remains web-focused.'} />
      <Card style={styles.stack}>
        <Text tone="secondary">This workspace is available on fitmacros.app and opens in your browser.</Text>
        <Button onPress={() => void Linking.openURL(url)}>Open {title} on fitmacros.app</Button>
      </Card>
    </FormScrollView>
  );
}

const styles = StyleSheet.create({ content: { gap: spacingTokens.lg, padding: spacingTokens.page, paddingBottom: spacingTokens.xxl * 2 }, stack: { gap: spacingTokens.md } });
