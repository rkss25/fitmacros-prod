import { useEffect, useMemo, useRef, useState } from 'react';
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
  const signedInName = getSignedInPublicSubmissionName({ alias: profileAlias, email: signedInEmail });
  const initialState = useMemo(
    () => ({ name: isLoggedIn ? signedInName : '', email: signedInEmail, topic: '', message: '', accountContext: '', honeypot: '' }),
    [isLoggedIn, signedInEmail, signedInName]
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

  useEffect(() => {
    if (!isLoggedIn) return;
    setValues((current) => ({
      ...current,
      name: current.name || signedInName,
      email: signedInEmail,
    }));
  }, [isLoggedIn, signedInEmail, signedInName]);

  function handleChange(event) {
    const { name, value } = event.target;
    if (!name) return;
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const submission = {
      ...values,
      name: String(values.name || '').trim(),
      email: isLoggedIn ? signedInEmail : values.email,
    };
    const nextErrors = validateContactSubmission(submission);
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
    setSuccess(serializedAttachments.length > 0 ? 'Sent. Your message and attachments are with us.' : 'Sent. Your message is with us.');
    setValues((current) => ({ ...initialState, name: isLoggedIn ? current.name : '', email: isLoggedIn ? signedInEmail : current.email }));
    setAttachments([]);
    setTurnstileToken('');
    setTurnstileResetSignal((value) => value + 1);
  }

  return (
    <PublicPageFormShell eyebrow="Contact" title="Contact fitmacros" description="Billing, account, business, or company inquiries.">
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.hiddenField} aria-hidden="true">
          <HoneypotInputControl value={values.honeypot} onChange={handleChange} />
        </div>
        <div className={styles.fieldGrid}>
          <PublicFormField label="Name" name="name" value={values.name} onChange={handleChange} error={errors.name} required disabled={submitting} placeholder="Your name or alias" />
          <PublicFormField label="Email" name="email" type="email" value={isLoggedIn ? signedInEmail : values.email} onChange={handleChange} error={errors.email} required disabled={submitting || isLoggedIn} placeholder="you@example.com" />
        </div>
        <PublicFormField label="Category" name="topic" as="select" options={contactTopicOptions} value={values.topic} onChange={handleChange} error={errors.topic} required disabled={submitting} placeholder="Choose a category" />
        {!isLoggedIn ? <PublicFormField label="Account context" name="accountContext" value={values.accountContext} onChange={handleChange} placeholder="Optional" disabled={submitting} /> : null}
        <PublicFormField label="Message" name="message" as="textarea" rows={6} value={values.message} onChange={handleChange} error={errors.message} required disabled={submitting} placeholder="How can we help?" />
        <PublicFormField label="Attachment" name="attachments" as="attachments" allowAttachments attachments={attachments} onAttachmentsChange={setAttachments} attachmentError={attachmentError} onAttachmentErrorChange={setAttachmentError} attachmentHelp={getPublicSubmissionAttachmentHelpText()} accept={PUBLIC_SUBMISSION_ATTACHMENT_ACCEPT} disabled={submitting} attachmentLabel="Choose files" />
        <PublicBotProtection ref={botProtectionRef} action="contact_submit" onTokenChange={setTurnstileToken} resetSignal={turnstileResetSignal} />
        <PublicFormSubmitState error={error} success={success} />
        <div className={styles.actionRow}>
          <Button type="submit" disabled={submitting}>{submitting && turnstileConfigured && !turnstileToken ? 'Checking…' : submitting ? 'Sending…' : 'Submit'}</Button>
        </div>
      </form>
    </PublicPageFormShell>
  );
}
