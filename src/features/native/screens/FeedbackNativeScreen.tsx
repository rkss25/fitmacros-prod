import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import firebaseDataService from '@/data/firebase/firebaseDataService';
import { Button, FormScrollView, Input, Select, Text } from '@/components/primitives';
import { mobileLayoutTokens, spacingTokens } from '@/design/tokens';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';
import { useProfileStore } from '@/stores/profileStore';
import { triggerNativeHaptic } from '@/platform/haptics/hapticsService.native';
import { feedbackTypeOptions } from '@/features/public/lib/publicSubmissionSubjects';
import { validateFeedbackSubmission } from '@/features/public/lib/publicSubmissionValidation';
import { GroupedSection } from '@/features/native/components/NativeScreenComponents';

const OPTIONS = feedbackTypeOptions.map((value) => ({ label: value, value }));

export default function FeedbackNativeScreen() {
  const session = useAuthSession();
  const savedProfile = useProfileStore((state) => state.profile?.profile || {});
  const name = String((savedProfile as Record<string, unknown>).preferredName || (savedProfile as Record<string, unknown>).displayName || session.user?.displayName || session.user?.email?.split('@')[0] || '').trim();
  const email = String(session.user?.email || '').trim();
  const [feedbackType, setFeedbackType] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const values = useMemo(() => ({ name, email, feedbackType, message, honeypot: '' }), [email, feedbackType, message, name]);

  async function submit() {
    const errors = validateFeedbackSubmission(values);
    const first = Object.values(errors)[0] || '';
    if (first) { setError(first); setNotice(''); return; }
    const repo = firebaseDataService.implementation?.publicSubmissions;
    if (!repo) { setError('Feedback is unavailable right now.'); return; }
    setSubmitting(true); setError(''); setNotice('');
    const result = await repo.submitFeedback({ ...values, route: '/feedback', userAgent: 'fitmacros-native', attachments: [], turnstileToken: '', platform: 'native' }) as { ok?: boolean; error?: string; message?: string };
    setSubmitting(false);
    if (!result?.ok) { setError(String(result?.error || 'Unable to send feedback right now.')); return; }
    void triggerNativeHaptic('success');
    setFeedbackType(''); setMessage(''); setNotice('Your feedback was sent. Thank you.');
  }

  return (
    <FormScrollView contentContainerStyle={styles.content}>
      <Text variant="rowDetail" tone="secondary">Tell us what felt unclear, broken, or worth improving.</Text>
      <GroupedSection title="Your feedback">
        <View style={styles.formGroup}>
          <Input label="Name" value={name} editable={false} />
          <Input label="Email" value={email} editable={false} keyboardIntent="email" />
          <Select label="Feedback type" value={feedbackType} options={OPTIONS} onValueChange={setFeedbackType} />
          <Input label="Message" value={message} onChangeText={setMessage} multiline numberOfLines={6} helperText="Please include enough detail for us to understand what happened or what you would like improved." />
        </View>
      </GroupedSection>
      {error ? <Text tone="danger" accessibilityRole="alert">{error}</Text> : null}
      {notice ? <Text tone="success" accessibilityRole="alert">{notice}</Text> : null}
      <Button fullWidth disabled={submitting} onPress={() => void submit()}>{submitting ? 'Sending…' : 'Submit feedback'}</Button>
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
  formGroup: { gap: spacingTokens.md, padding: spacingTokens.md },
});
