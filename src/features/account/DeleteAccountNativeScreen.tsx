import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Card, FormScrollView, Text } from '@/components/primitives';
import { spacingTokens } from '@/design/tokens';
import { NativeScreenHeader } from '@/features/native/components/NativeScreenComponents';
import { requestAccountDeletion } from '@/features/account/lib/accountDeletionApi.native';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';
import { triggerNativeHaptic } from '@/platform/haptics/hapticsService.native';

const STEPS = Object.freeze({
  INFO: 'info',
  CHOOSE: 'choose',
  CONFIRM_IMMEDIATE: 'confirm_immediate',
  CONFIRM_GRACE: 'confirm_grace',
  DONE: 'done',
});

export default function DeleteAccountNativeScreen() {
  const session = useAuthSession();
  const [step, setStep] = useState(STEPS.INFO);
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
    setTimeout(() => {
      void session.logout().catch(() => {});
    }, 1200);
  }

  if (!session.user) {
    return (
      <FormScrollView contentContainerStyle={styles.content}>
        <NativeScreenHeader title="Delete account" subtitle="You need to be signed in to request account deletion." />
        <Card><Text>Sign in first, then return here to manage account deletion.</Text></Card>
      </FormScrollView>
    );
  }

  if (step === STEPS.DONE) {
    return (
      <FormScrollView contentContainerStyle={styles.content}>
        <NativeScreenHeader title="Request received" subtitle="Your account deletion request was accepted." />
        <Card style={styles.stack}>
          <Text>{doneMessage}</Text>
          <Text variant="caption" tone="secondary">If you remain on this screen briefly, sign-out will complete automatically.</Text>
        </Card>
      </FormScrollView>
    );
  }

  return (
    <FormScrollView contentContainerStyle={styles.content}>
      <NativeScreenHeader
        title="Delete account"
        subtitle="Permanently remove your fitmacros account and personal data."
      />
      <Card style={styles.stack}>
        {step === STEPS.INFO ? (
          <>
            <Text>Deleting your account removes saved history, targets, templates, and profile data. If you have an active Premium subscription, cancel it first before deleting the account.</Text>
            <Button fullWidth onPress={() => setStep(STEPS.CHOOSE)}>Continue</Button>
          </>
        ) : null}

        {step === STEPS.CHOOSE ? (
          <>
            <Text variant="sectionTitle">Choose deletion timing</Text>
            <Button fullWidth variant="secondary" onPress={() => setStep(STEPS.CONFIRM_GRACE)}>7-day grace period</Button>
            <Text variant="caption" tone="secondary">Hide the account now and keep a restore window before permanent deletion.</Text>
            <Button fullWidth variant="secondary" onPress={() => setStep(STEPS.CONFIRM_IMMEDIATE)}>Delete immediately</Button>
            <Text variant="caption" tone="secondary">Permanently delete the account right away. This cannot be undone.</Text>
          </>
        ) : null}

        {step === STEPS.CONFIRM_GRACE ? (
          <>
            <Text>Your account will enter a 7-day deletion grace period. You will be signed out, and signing in again during the grace period will offer a restore action.</Text>
            {error ? <Text tone="danger" accessibilityRole="alert">{error}</Text> : null}
            <View style={styles.actions}>
              <Button fullWidth disabled={processing} onPress={() => void handleDelete('grace')}>
                {processing ? 'Processing…' : 'Start grace period'}
              </Button>
              <Button fullWidth variant="secondary" disabled={processing} onPress={() => setStep(STEPS.CHOOSE)}>Back</Button>
            </View>
          </>
        ) : null}

        {step === STEPS.CONFIRM_IMMEDIATE ? (
          <>
            <Text>This immediately deletes your account data and signs you out. Make sure any active Premium subscription is canceled first. This action cannot be undone.</Text>
            {error ? <Text tone="danger" accessibilityRole="alert">{error}</Text> : null}
            <View style={styles.actions}>
              <Button fullWidth disabled={processing} onPress={() => void handleDelete('immediate')}>
                {processing ? 'Deleting…' : 'Delete permanently'}
              </Button>
              <Button fullWidth variant="secondary" disabled={processing} onPress={() => setStep(STEPS.CHOOSE)}>Back</Button>
            </View>
          </>
        ) : null}
      </Card>
    </FormScrollView>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacingTokens.lg, padding: spacingTokens.page, paddingBottom: spacingTokens.xxl * 2 },
  stack: { gap: spacingTokens.md },
  actions: { gap: spacingTokens.sm },
});
