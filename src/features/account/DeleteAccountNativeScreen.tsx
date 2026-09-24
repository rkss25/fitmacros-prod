import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Card, FormScrollView, Text } from '@/components/primitives';
import { mobileLayoutTokens, spacingTokens } from '@/design/tokens';
import { useFitmacrosTheme } from '@/design/ThemeProvider';
import { GroupedSection, ListRow } from '@/features/native/components/NativeScreenComponents';
import { requestAccountDeletion } from '@/features/account/lib/accountDeletionApi.native';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';
import { triggerNativeHaptic } from '@/platform/haptics/hapticsService.native';

const STEPS = Object.freeze({
  INFO: 'info',
  CHOOSE: 'choose',
  CONFIRM_IMMEDIATE: 'confirm_immediate',
  CONFIRM_GRACE: 'confirm_grace',
  DONE: 'done',
} as const);

type DeleteAccountStep = (typeof STEPS)[keyof typeof STEPS];

export default function DeleteAccountNativeScreen() {
  const session = useAuthSession();
  const theme = useFitmacrosTheme();
  const [step, setStep] = useState<DeleteAccountStep>(STEPS.INFO);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [doneMessage, setDoneMessage] = useState('');

  async function handleDelete(mode: 'grace' | 'immediate') {
    setProcessing(true);
    setError('');
    const result = await requestAccountDeletion(mode);

    if (!result.ok) {
      setError(String(result.error || 'Unable to process your deletion request right now.'));
      setProcessing(false);
      return;
    }

    setDoneMessage(
      mode === 'immediate'
        ? 'Your account deletion is being processed now. fitmacros will sign you out.'
        : 'Your 7-day deletion grace period is active. fitmacros will sign you out, and you can restore the account by signing in again before the deadline.',
    );
    setStep(STEPS.DONE);
    setProcessing(false);
    void triggerNativeHaptic('success');
    setTimeout(() => { void session.logout().catch(() => {}); }, 1200);
  }

  if (!session.user) {
    return (
      <FormScrollView contentContainerStyle={styles.content}>
        <Card variant="emphasis" style={styles.stack}>
          <Text variant="sectionHeading">Sign in required</Text>
          <Text variant="rowDetail" tone="secondary">Sign in first, then return here to manage account deletion.</Text>
        </Card>
      </FormScrollView>
    );
  }

  if (step === STEPS.DONE) {
    return (
      <FormScrollView contentContainerStyle={styles.content}>
        <Card variant="emphasis" style={styles.stack}>
          <Text variant="screenHeading">Request received</Text>
          <Text>{doneMessage}</Text>
          <Text variant="rowDetail" tone="secondary">Sign-out will complete automatically in a moment.</Text>
        </Card>
      </FormScrollView>
    );
  }

  return (
    <FormScrollView contentContainerStyle={styles.content}>
      {step === STEPS.INFO ? (
        <>
          <Card variant="emphasis" style={[styles.stack, { backgroundColor: theme.semantic.dangerSurface }] }>
            <Text variant="sectionHeading" tone="danger">Permanent account action</Text>
            <Text variant="screenHeading">Delete your fitmacros account</Text>
            <Text variant="rowDetail" tone="secondary">Deleting your account removes saved history, targets, templates, and profile data.</Text>
          </Card>
          <GroupedSection title="Before you continue">
            <ListRow title="Premium subscription" subtitle="If you have an active subscription, cancel it through your app-store account before deleting fitmacros." accessory="none" />
            <ListRow title="Your data" subtitle="History, targets, saved meals, and profile data are included in the deletion request." accessory="none" showSeparator={false} />
          </GroupedSection>
          <Button fullWidth variant="danger" onPress={() => setStep(STEPS.CHOOSE)}>Continue to deletion options</Button>
        </>
      ) : null}

      {step === STEPS.CHOOSE ? (
        <GroupedSection title="Choose deletion timing" detail="You can keep a short restore window or delete immediately.">
          <ListRow
            title="7-day grace period"
            subtitle="Hide the account now and keep a restore window before permanent deletion."
            onPress={() => setStep(STEPS.CONFIRM_GRACE)}
          />
          <ListRow
            title="Delete immediately"
            subtitle="Permanently delete the account right away. This cannot be undone."
            destructive
            onPress={() => setStep(STEPS.CONFIRM_IMMEDIATE)}
            showSeparator={false}
          />
        </GroupedSection>
      ) : null}

      {step === STEPS.CONFIRM_GRACE ? (
        <Card variant="emphasis" style={styles.stack}>
          <Text variant="sectionHeading">Start the 7-day grace period?</Text>
          <Text variant="rowDetail" tone="secondary">Your account will be hidden and you will be signed out. Signing in again during the grace period will offer a restore action.</Text>
          {error ? <Text tone="danger" accessibilityRole="alert">{error}</Text> : null}
          <View style={styles.actions}>
            <Button fullWidth disabled={processing} onPress={() => void handleDelete('grace')}>{processing ? 'Processing…' : 'Start grace period'}</Button>
            <Button fullWidth variant="secondary" disabled={processing} onPress={() => setStep(STEPS.CHOOSE)}>Back</Button>
          </View>
        </Card>
      ) : null}

      {step === STEPS.CONFIRM_IMMEDIATE ? (
        <Card variant="emphasis" style={[styles.stack, { backgroundColor: theme.semantic.dangerSurface }] }>
          <Text variant="sectionHeading" tone="danger">Delete permanently?</Text>
          <Text variant="rowDetail">This immediately starts permanent account deletion and signs you out. This action cannot be undone.</Text>
          {error ? <Text tone="danger" accessibilityRole="alert">{error}</Text> : null}
          <View style={styles.actions}>
            <Button fullWidth variant="danger" disabled={processing} onPress={() => void handleDelete('immediate')}>{processing ? 'Deleting…' : 'Delete permanently'}</Button>
            <Button fullWidth variant="secondary" disabled={processing} onPress={() => setStep(STEPS.CHOOSE)}>Back</Button>
          </View>
        </Card>
      ) : null}
    </FormScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacingTokens.xl,
    paddingHorizontal: mobileLayoutTokens.pageGutter,
    paddingTop: spacingTokens.lg,
    paddingBottom: spacingTokens.xxl * 2,
  },
  stack: { gap: spacingTokens.md },
  actions: { gap: spacingTokens.sm },
});
