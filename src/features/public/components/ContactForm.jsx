import { useMemo, useRef, useState } from 'react';
import Button from '../../../components/ui/Button';
import { useAuthUser } from '../../../stores/authStore.selectors';
import { useSavedProfile } from '../../../stores/profileStore.selectors';
import { HoneypotInputControl } from '../../../components/ui/SharedFormControls';
import PublicFormField from './PublicFormField';
import PublicFormSubmitState from './PublicFormSubmitState';
import { getPublicSubmissionProfileAlias, getSignedInPublicSubmissionName } from '../lib/publicSubmissionIdentity';
import PublicPageFormShell from './PublicPageFormShell';
import PublicBotProtection from './PublicBotProtection';
import { submitContactInquiry } from '../lib/publicSubmissionApi';
import { isTurnstileConfiguredOnClient } from '../lib/publicBotProtection';
import {
  getPublicSubmissionAttachmentHelpText,
  PUBLIC_SUBMISSION_ATTACHMENT_ACCEPT,
  serializePublicSubmissionAttachments,
} from '../lib/publicSubmissionAttachments';
import { validateContactSubmission } from '../lib/publicSubmissionValidation';
import { contactTopicOptions } from '../lib/publicSubmissionSubjects';

import styles from './PublicSubmissionForm.module.css';

export default function ContactForm() {
  const user = useAuthUser();
  const savedProfile = useSavedProfile();
  const isLoggedIn = Boolean(user);
  const turnstileConfigured = isTurnstileConfiguredOnClient();
  const signedInEmail = String(user?.email || '').trim();
  const profileAlias = getPublicSubmissionProfileAlias(savedProfile);
  const initialState = useMemo(
    () => ({ name: '', email: signedInEmail, topic: '', message: '', accountContext: '', honeypot: '' }),
    [signedInEmail]
  );
  const [values, setValues] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [attachmentError, setAttachmentError] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetSignal, setTurnstileResetSignal] = useState(0);
  const botProtectionRef = useRef(null);

  function handleChange(event) {
    const { name, value } = event.target;
    if (!name) return;
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const submission = {
      ...values,
      name: isLoggedIn
        ? getSignedInPublicSubmissionName({ alias: profileAlias, email: signedInEmail })
        : values.name,
      email: isLoggedIn ? signedInEmail : values.email,
    };
    const nextErrors = validateContactSubmission(submission);
    if (isLoggedIn) { delete nextErrors.name; delete nextErrors.email; }
    setErrors(nextErrors);
    setError('');
    setSuccess('');
    setAttachmentError('');
    if (Object.keys(nextErrors).length) return;
    setSubmitting(true);

    let serializedAttachments = [];
    try {
      serializedAttachments = await serializePublicSubmissionAttachments(attachments);
    } catch (attachmentIssue) {
      setSubmitting(false);
      setAttachmentError(String(attachmentIssue?.message || 'One of the attachments could not be prepared.'));
      return;
    }

    let resolvedTurnstileToken = '';
    if (turnstileConfigured) {
      try {
        resolvedTurnstileToken = await botProtectionRef.current?.execute();
      } catch (botIssue) {
        setSubmitting(false);
        setTurnstileToken('');
        setError(String(botIssue?.message || 'Bot protection could not be completed. Please try again.'));
        return;
      }

      if (!resolvedTurnstileToken) {
        setSubmitting(false);
        setTurnstileToken('');
        setError('Bot protection could not be completed. Please try again.');
        return;
      }
    }

    const result = await submitContactInquiry({ ...submission, attachments: serializedAttachments, turnstileToken: resolvedTurnstileToken });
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
    <PublicPageFormShell eyebrow="Support route" title="Contact fitmacros" description="Use this for billing, account, business, partnership, press, or general company inquiries. Product ideas belong in Feedback.">
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.hiddenField} aria-hidden="true">
          <HoneypotInputControl value={values.honeypot} onChange={handleChange} />
        </div>
        {isLoggedIn ? (
          <div className={styles.authInfo}>
            <span className={styles.authLabel}>Signed in email</span>
            <span className={styles.authValue}>{signedInEmail || 'Email unavailable'}</span>
          </div>
        ) : (
          <>
            <PublicFormField label="Name or alias" name="name" value={values.name} onChange={handleChange} error={errors.name} required disabled={submitting} />
            <PublicFormField label="Email" name="email" type="email" value={values.email} onChange={handleChange} error={errors.email} required disabled={submitting} />
          </>
        )}
        <PublicFormField label="Topic" name="topic" as="select" options={contactTopicOptions} value={values.topic} onChange={handleChange} error={errors.topic} required disabled={submitting} placeholder="Choose a topic" />
        {!isLoggedIn ? <PublicFormField label="Existing account context (optional)" name="accountContext" value={values.accountContext} onChange={handleChange} placeholder="Account email or a short note" disabled={submitting} /> : null}
        <PublicFormField label="Message" name="message" as="textarea" rows={7} value={values.message} onChange={handleChange} error={errors.message} required allowAttachments attachments={attachments} onAttachmentsChange={setAttachments} attachmentError={attachmentError} onAttachmentErrorChange={setAttachmentError} attachmentHelp={getPublicSubmissionAttachmentHelpText()} accept={PUBLIC_SUBMISSION_ATTACHMENT_ACCEPT} disabled={submitting} />
        <PublicBotProtection action="contact_submit" onTokenChange={setTurnstileToken} resetSignal={turnstileResetSignal} />
        <PublicFormSubmitState error={error} success={success} />
        <div className={styles.actionRow}>
          <Button type="submit" disabled={submitting} fullWidth>{submitting && turnstileConfigured && !turnstileToken ? 'Checking…' : submitting ? 'Sending…' : 'Send message'}</Button>
        </div>
      </form>
    </PublicPageFormShell>
  );
}
