import { useRef, useState } from 'react';
import { Platform, ScrollView, Text, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Action, Choices, Copy, Field, Panel, experienceStyles as styles } from '@/features/protected/universal/ExperiencePrimitives';
import { useAuthenticatedPalette } from '@/features/protected/design/AuthenticatedPalette';
import { useAuthUser } from '@/runtime/auth/useProductUser';
import { useSavedProfile } from '@/stores/profileStore.selectors';
import { feedbackTypeOptions } from '@/features/public/lib/publicSubmissionSubjects';
import { validateFeedbackSubmission } from '@/features/public/lib/publicSubmissionValidation';
import { getPublicSubmissionProfileAlias, getSignedInPublicSubmissionName } from '@/features/public/lib/publicSubmissionIdentity';
import FeedbackSecurity from './FeedbackSecurity';
import botProtectionService from '@/platform/bot-protection/botProtectionService';
import { preparePickedAttachments, sendFeedback } from './feedbackPlatform';

export default function FeedbackScreen() {
  const user = useAuthUser(); const profile = useSavedProfile(); const p = useAuthenticatedPalette();
  const email = String(user?.email || '').trim();
  const name = getSignedInPublicSubmissionName({ alias: getPublicSubmissionProfileAlias(profile), email });
  const [feedbackType, setFeedbackType] = useState(''); const [message, setMessage] = useState('');
  const [attachments, setAttachments] = useState([]); const [busy, setBusy] = useState(false);
  const pending = useRef(false); const [error, setError] = useState(''); const [notice, setNotice] = useState('');
  const [token, setToken] = useState(''); const [reset, setReset] = useState(0); const security = useRef(null);
  async function attach() {
    if (pending.current) return; pending.current = true; setBusy(true); setError('');
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/jpeg', 'image/png'], multiple: true, copyToCacheDirectory: true });
      if (!result.canceled) setAttachments(await preparePickedAttachments(attachments, result.assets));
    } catch (issue) { setError(issue.message || 'Unable to attach this file.'); }
    finally { pending.current = false; setBusy(false); }
  }
  async function submit() {
    if (pending.current || !user) return;
    const values = { name, email, feedbackType, message, honeypot: '' };
    const errors = validateFeedbackSubmission(values);
    if (Object.keys(errors).length) { setError(Object.values(errors).join(' ')); return; }
    pending.current = true; setBusy(true); setError(''); setNotice('');
    try {
      const turnstileToken = token || (botProtectionService.implementation?.isConfigured() ? await security.current?.execute() : '');
      if (botProtectionService.implementation?.isConfigured() && !turnstileToken) throw new Error('Please complete bot protection before submitting.');
      const result = await sendFeedback({ ...values, attachments, turnstileToken });
      if (!result?.ok) throw new Error(result?.error || 'Unable to send feedback right now.');
      setFeedbackType(''); setMessage(''); setAttachments([]); setNotice('Your feedback was sent. Thank you.');
    } catch (issue) { setError(issue.message || 'Unable to send feedback right now.'); }
    finally { setToken(''); setReset(value => value + 1); pending.current = false; setBusy(false); }
  }
  return <ScrollView scrollEnabled={Platform.OS !== 'web'} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.page}><Copy large>Help shape fitmacros.</Copy><Copy muted>Tell us what felt unclear, what went wrong, or what could work better.</Copy><Panel><Copy>{name}</Copy><Copy muted>{email}</Copy></Panel><Choices label="Feedback type" value={feedbackType} options={feedbackTypeOptions.map(label => ({ key: label, label }))} onChange={setFeedbackType} disabled={busy} /><Field label="Message" value={message} onChange={setMessage} multiline disabled={busy} /><Panel><Copy>Attachments</Copy><Copy muted>Up to 3 PDF, JPG, or PNG files. 5 MB each, 10 MB total.</Copy>{attachments.map((attachment, index) => <View key={attachment.id || index} style={{ gap: 8 }}><Copy>{attachment.name || attachment.filename}</Copy><Action label={`Remove ${attachment.name || attachment.filename}`} disabled={busy} onPress={() => setAttachments(current => current.filter((_, itemIndex) => itemIndex !== index))} /></View>)}<Action label="Attach files" disabled={busy || attachments.length >= 3} onPress={attach} /></Panel><FeedbackSecurity ref={security} action="feedback_submit" onTokenChange={setToken} resetSignal={reset} />{error ? <Text accessibilityRole="alert" style={{ color: p.danger }}>{error}</Text> : null}{notice ? <Copy>{notice}</Copy> : null}<Action primary label={busy ? 'Please wait…' : 'Send feedback'} disabled={busy || !user} onPress={submit} /></ScrollView>;
}
