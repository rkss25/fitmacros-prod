import { StyleSheet, View } from 'react-native';

import { Button, Card, FormScrollView, Text } from '@/components/primitives';
import { spacingTokens } from '@/design/tokens';
import { NativeScreenHeader } from '@/features/native/components/NativeScreenComponents';

function formatExpiry(expiresAtMs: number | null) {
  if (!expiresAtMs) return 'the end of the grace period';
  try {
    return new Date(expiresAtMs).toLocaleString();
  } catch {
    return 'the end of the grace period';
  }
}

type Props = {
  expiresAtMs?: number | null;
  error?: string;
  restoring?: boolean;
  onRestore(): Promise<{ ok: boolean; error?: string }>;
  onLogout(): Promise<unknown> | unknown;
};

export default function AccountDeletionRestoreNativeScreen({
  expiresAtMs = null,
  error = '',
  restoring = false,
  onRestore,
  onLogout,
}: Props) {
  return (
    <FormScrollView contentContainerStyle={styles.content}>
      <NativeScreenHeader
        title="Account scheduled for deletion"
        subtitle="fitmacros paused normal app access while your deletion grace period is active."
      />
      <Card style={styles.card}>
        <Text>
          Restore this account before {formatExpiry(expiresAtMs)} to keep your history, targets, templates, and profile data.
        </Text>
        {error ? <Text tone="danger" accessibilityRole="alert">{error}</Text> : null}
        <View style={styles.actions}>
          <Button fullWidth disabled={restoring} onPress={() => void onRestore()}>
            {restoring ? 'Restoring…' : 'Restore account'}
          </Button>
          <Button fullWidth variant="secondary" disabled={restoring} onPress={() => void onLogout()}>
            Sign out
          </Button>
        </View>
      </Card>
    </FormScrollView>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacingTokens.lg, padding: spacingTokens.page, paddingBottom: spacingTokens.xxl * 2 },
  card: { gap: spacingTokens.lg },
  actions: { gap: spacingTokens.sm },
});
