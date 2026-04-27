import { useMemo, useState } from 'react';
import Button from '../../../components/ui/Button';
import { useAuthUser } from '../../../stores/authStore.selectors';
import PublicFormField from './PublicFormField';
import PublicFormSubmitState from './PublicFormSubmitState';
import PublicPageFormShell from './PublicPageFormShell';
import PublicBotProtection from './PublicBotProtection';
import { submitContactInquiry } from '../lib/publicSubmissionApi';
import { isTurnstileConfiguredOnClient } from '../lib/publicBotProtection';
import { serializePublicSubmissionAttachments } from '../lib/publicSubmissionAttachments';
import { validateContactSubmission } from '../lib/publicSubmissionValidation';
import { contactTopicOptions } from '../lib/publicSubmissionSubjects';

export default function ContactForm() {
  const user = useAuthUser();
  const isLoggedIn = Boolean(user);
  const turnstileConfigured = isTurnstileConfiguredOnClient();
  const initialState = useMemo(() => ({ name: user?.displayName || '', email: user?.email || '', topic: '', message: '', accountContext: '', honeypot: '' }), [user?.displayName, user?.email]);
  const [values, setValues] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [attachmentError, setAttachmentError] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetSignal, setTurnstileResetSignal] = useState(0);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const submission = { ...values, name: isLoggedIn ? (user.displayName || 'Signed-in user') : values.name, email: isLoggedIn ? (user.email || '') : values.email };
    const nextErrors = validateContactSubmission(submission);
    if (isLoggedIn) { delete nextErrors.name; delete nextErrors.email; }
    setErrors(nextErrors);
    setError('');
    setSuccess('');
    setAttachmentError('');
    if (Object.keys(nextErrors).length) return;
    if (turnstileConfigured && !turnstileToken) {
      setError('Please complete the bot protection check before sending your message.');
      return;
    }
    setSubmitting(true);

    let serializedAttachments = [];
    try {
      serializedAttachments = await serializePublicSubmissionAttachments(attachments);
    } catch (attachmentIssue) {
      setSubmitting(false);
      setAttachmentError(String(attachmentIssue?.message || 'One of the attachments could not be prepared.'));
      return;
    }

    const result = await submitContactInquiry({ ...submission, attachments: serializedAttachments, turnstileToken });
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
      setTurnstileToken('');
      setTurnstileResetSignal((value) => value + 1);
      return;
    }
    setSuccess(serializedAttachments.length > 0 ? 'Your message and attachments have been sent. Use Support Center for self-serve help while you wait.' : 'Your message has been sent. Use Support Center for self-serve help while you wait.');
    setValues((current) => ({ ...initialState, name: current.name, email: current.email }));
    setAttachments([]);
    setTurnstileToken('');
    setTurnstileResetSignal((value) => value + 1);
  }

  return (
    <PublicPageFormShell title="Contact fitmacros" description="Use this for billing, account, business, partnership, press, or general company inquiries. Product ideas belong in Feedback.">
      <form onSubmit={handleSubmit} style={formStyle}>
        <div style={{ display: 'none' }} aria-hidden="true">
          <input name="honeypot" value={values.honeypot} onChange={handleChange} tabIndex={-1} autoComplete="off" />
        </div>
        {isLoggedIn ? (
          <div style={authInfoStyle}>
            <span style={authLabelStyle}>Signed in as</span>
            <span style={authValueStyle}>{user.displayName || user.email}</span>
            {user.displayName && user.email ? <span style={authEmailStyle}>{user.email}</span> : null}
          </div>
        ) : (
          <>
            <PublicFormField label="Name" name="name" value={values.name} onChange={handleChange} error={errors.name} required disabled={submitting} />
            <PublicFormField label="Email" name="email" type="email" value={values.email} onChange={handleChange} error={errors.email} required disabled={submitting} />
          </>
        )}
        <PublicFormField label="Topic" name="topic" as="select" options={contactTopicOptions} value={values.topic} onChange={handleChange} error={errors.topic} required disabled={submitting} />
        {!isLoggedIn ? <PublicFormField label="Existing account context (optional)" name="accountContext" value={values.accountContext} onChange={handleChange} placeholder="Account email or a short note" disabled={submitting} /> : null}
        <PublicFormField label="Message" name="message" as="textarea" rows={7} value={values.message} onChange={handleChange} error={errors.message} required allowAttachments attachments={attachments} onAttachmentsChange={setAttachments} attachmentError={attachmentError} onAttachmentErrorChange={setAttachmentError} disabled={submitting} />
        <PublicBotProtection action="contact_submit" onTokenChange={setTurnstileToken} resetSignal={turnstileResetSignal} />
        <PublicFormSubmitState error={error} success={success} />
        <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
          <Button type="submit" disabled={submitting}>{submitting ? 'Sending…' : 'Send message'}</Button>
        </div>
      </form>
    </PublicPageFormShell>
  );
}
const formStyle = { display: 'grid', gap: 16 };
const authInfoStyle = { display: 'grid', gap: 2, padding: '12px 16px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg)' };
const authLabelStyle = { fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.04em', textTransform: 'uppercase' };
const authValueStyle = { fontSize: 15, fontWeight: 600, color: 'var(--text)' };
const authEmailStyle = { fontSize: 13, color: 'var(--text-muted)' };
