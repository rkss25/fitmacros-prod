import { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { Action, Copy, Panel } from '@/features/protected/universal/ExperiencePrimitives';
import { useAuthenticatedPalette } from '@/features/protected/design/AuthenticatedPalette';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';
import { requestAccountDeletion } from '../lib/accountDeletionApi';

export default function DeleteAccountFlow({ onBack }: { onBack?: () => void }) {
  const session = useAuthSession();
  const p = useAuthenticatedPalette();
  const [step, setStep] = useState('info');
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  async function remove(mode: 'grace' | 'immediate') {
    if (pending.current || !session.user) return;
    pending.current = true; setBusy(true); setError('');
    try {
      const result = await requestAccountDeletion(mode);
      if (!result.ok) throw new Error(String(result.error || 'Unable to process this request.'));
      setMessage(mode === 'immediate' ? 'Your permanent deletion request has been accepted.' : 'Your 7-day grace period is active. Sign in again before the deadline to restore your account.');
      setStep('done');
      try { await session.logout(); } catch { setError('Your request was accepted, but sign-out could not finish. Please try signing out again.'); }
    } catch (issue) { setError(String((issue as Error)?.message || 'Please try again or contact support.')); }
    finally { pending.current = false; setBusy(false); }
  }
  if (!session.user && step !== 'done') return <Copy>Sign in to manage account deletion.</Copy>;
  return <View style={{ gap: 18 }}><Copy large>{step === 'done' ? 'Request received' : 'Your account, your choice.'}</Copy>
    {step === 'info' ? <><Copy>Deleting your account removes your saved history, targets, meals, and profile data.</Copy><Panel><Copy>Cancel any active Premium subscription first through the provider you used to purchase it.</Copy><Copy muted>You can choose a 7-day restore window or permanent deletion immediately.</Copy></Panel><Action danger label="Continue to deletion options" onPress={() => setStep('choose')} />{onBack ? <Action label="Keep my account" onPress={onBack} /> : null}</> : null}
    {step === 'choose' ? <><Action label="7-day grace period" onPress={() => setStep('grace')} /><Action danger label="Delete immediately" onPress={() => setStep('immediate')} /><Action label="Back" onPress={() => setStep('info')} /></> : null}
    {step === 'grace' || step === 'immediate' ? <><Copy>{step === 'grace' ? 'Hide your account and sign out now? You can restore it by signing in during the next 7 days. After that, deletion is permanent.' : 'Delete your account permanently? This starts deletion immediately and signs you out. It cannot be undone.'}</Copy><Action danger label={busy ? 'Processing…' : step === 'grace' ? 'Start grace period' : 'Delete permanently'} disabled={busy} onPress={() => void remove(step as 'grace' | 'immediate')} /><Action label="Back" disabled={busy} onPress={() => setStep('choose')} /></> : null}
    {step === 'done' ? <><Copy>{message}</Copy>{error ? <Action label="Sign out" disabled={busy} onPress={() => { void session.logout().catch(() => setError('Sign-out is still unavailable. Please try again.')); }} /> : null}</> : null}
    {error ? <Text accessibilityRole="alert" style={{ color: p.danger }}>{error}</Text> : null}
  </View>;
}
