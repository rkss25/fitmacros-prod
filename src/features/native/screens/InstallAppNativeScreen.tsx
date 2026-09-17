import { StyleSheet } from 'react-native';
import { Card, FormScrollView, Text } from '@/components/primitives';
import { mobileLayoutTokens, spacingTokens } from '@/design/tokens';

export default function InstallAppNativeScreen() {
  return (
    <FormScrollView contentContainerStyle={styles.content}>
      <Card variant="emphasis" style={styles.stack}>
        <Text variant="sectionHeading">fitmacros is installed</Text>
        <Text variant="rowDetail" tone="secondary">You are already using the fitmacros app on this device. There is nothing else you need to install.</Text>
      </Card>
    </FormScrollView>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacingTokens.xl, paddingHorizontal: mobileLayoutTokens.pageGutter, paddingTop: spacingTokens.lg, paddingBottom: spacingTokens.xxl * 2 },
  stack: { gap: spacingTokens.md },
});
