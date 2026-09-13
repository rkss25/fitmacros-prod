import { StyleSheet } from 'react-native';
import { Card, FormScrollView, Text } from '@/components/primitives';
import { spacingTokens } from '@/design/tokens';
import { NativeScreenHeader } from '@/features/native/components/NativeScreenComponents';

export default function InstallAppNativeScreen() {
  return (
    <FormScrollView contentContainerStyle={styles.content}>
      <NativeScreenHeader title="Install fitmacros" subtitle="You are already using the native fitmacros app." />
      <Card variant="subtle" style={styles.stack}>
        <Text variant="sectionTitle">Native app installed</Text>
        <Text tone="secondary">Browser PWA install controls only apply to fitmacros on the web. iOS and Android use this native application instead.</Text>
      </Card>
    </FormScrollView>
  );
}

const styles = StyleSheet.create({ content: { gap: spacingTokens.lg, padding: spacingTokens.page, paddingBottom: spacingTokens.xxl * 2 }, stack: { gap: spacingTokens.md } });
