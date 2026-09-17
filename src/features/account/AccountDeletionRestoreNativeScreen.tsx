import { StyleSheet, View } from 'react-native';

import { Button, Card, FormScrollView, Text } from '@/components/primitives';
import { mobileLayoutTokens, spacingTokens } from '@/design/tokens';

function formatExpiry(expiresAtMs: number | null) {
  if (!expiresAtMs) return 'the end of the grace period';
  try { return new Date(expiresAtMs).toLocaleString(); } catch { return 'the end of the grace period'; }
}

type Props = {
  expiresAtMs?: number | null;
  error?: string;
  restoring?: boolean;
  onRestore(): Promise<{ ok: boolean; error?: string }>;
  onLogout(): Promise<unknown> | unknown;
};

export default function AccountDeletionRestoreNativeScreen({ expiresAtMs = null, error = '', restoring = false, onRestore, onLogout }: Props) {
  return (
    <FormScrollView contentContainerStyle={styles.content}>
      <Card variant="emphasis" style={styles.stack}>
        <Text accessibilityRole="header" variant="screenHeading">Account scheduled for deletion</Text>
        <Text variant="rowDetail" tone="secondary">Your deletion grace period is active, so normal fitmacros access is paused.</Text>
        <Text>Restore this account before {formatExpiry(expiresAtMs)} to keep your history, targets, saved meals, and profile data.</Text>
        {error ? <Text tone="danger" accessibilityRole="alert">{error}</Text> : null}
        <View style={styles.actions}>
          <Button fullWidth disabled={restoring} onPress={() => void onRestore()}>{restoring ? 'Restoring…' : 'Restore account'}</Button>
          <Button fullWidth variant="secondary" disabled={restoring} onPress={() => void onLogout()}>Sign out</Button>
        </View>
      </Card>
    </FormScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacingTokens.xl,
    paddingHorizontal: mobileLayoutTokens.pageGutter,
    paddingTop: spacingTokens.xl,
    paddingBottom: spacingTokens.xxl * 2,
  },
  stack: { gap: spacingTokens.md },
  actions: { gap: spacingTokens.sm },
});
