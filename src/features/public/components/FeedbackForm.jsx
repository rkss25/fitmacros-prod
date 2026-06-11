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
import { submitFeedback } from '../lib/publicSubmissionApi';
import { isTurnstileConfiguredOnClient } from '../lib/publicBotProtection';
import {
  getPublicSubmissionAttachmentHelpText,
  PUBLIC_SUBMISSION_ATTACHMENT_ACCEPT,
  serializePublicSubmissionAttachments,
} from '../lib/publicSubmissionAttachments';
import { validateFeedbackSubmission } from '../lib/publicSubmissionValidation';
import { feedbackTypeOptions } from '../lib/publicSubmissionSubjects';

import styles from './PublicSubmissionForm.module.css';

export default function FeedbackForm({ onSignIn = null, pathname = '/feedback' }) {
  const user = useAuthUser();
  const savedProfile = useSavedProfile();
  const turnstileConfigured = isTurnstileConfiguredOnClient();
  const signedInEmail = String(user?.email || '').trim();
  const profileAlias = getPublicSubmissionProfileAlias(savedProfile);
  const signedInName = getSignedInPublicSubmissionName({ alias: profileAlias, email: signedInEmail });
  const initialState = useMemo(
    () => ({ name: signedInName, email: signedInEmail, feedbackType: '', message: '', honeypot: '' }),
    [signedInEmail, signedInName]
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
    if (!user) return;
    setValues((current) => ({
      ...current,
      name: current.name || signedInName,
      email: signedInEmail,
    }));
  }, [signedInEmail, signedInName, user]);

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
      email: signedInEmail,
    };
    const nextErrors = validateFeedbackSubmission(submission);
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

    const result = await submitFeedback({ ...submission, route: pathname, userAgent: typeof navigator === 'undefined' ? '' : navigator.userAgent, attachments: serializedAttachments, turnstileToken: resolvedTurnstileToken });
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
      setTurnstileToken('');
      setTurnstileResetSignal((value) => value + 1);
      return;
    }
    setSuccess(serializedAttachments.length > 0 ? 'Sent. Your feedback and attachments are with us.' : 'Sent. Your feedback is with us.');
    setValues((current) => ({ ...initialState, name: current.name, email: signedInEmail }));
    setAttachments([]);
    setTurnstileToken('');
    setTurnstileResetSignal((value) => value + 1);
  }

  if (!user) {
    return (
      <PublicPageFormShell
        eyebrow="Feedback"
        title="Help improve fitmacros"
        description="Sign in so feedback can be tied to the right account context."
        infoTitle="Feedback route"
        infoDescription="Signed-in feedback helps us understand which account and workflow the issue belongs to."
        infoItems={[{ icon: '↳', title: 'Account linked', body: 'Feedback is attached to your signed-in fitmacros account.' }]}
        formTitle="Sign in to continue"
      >
        <div className={styles.signInPrompt}>
          <p className={styles.signInCopy}>Feedback is available after sign-in.</p>
          <div className={styles.actionRow}>
            <Button onClick={() => onSignIn?.('/login')}>Sign in</Button>
          </div>
        </div>
      </PublicPageFormShell>
    );
  }

  const feedbackInfoItems = [
    { icon: '⌁', title: 'Product feedback', body: 'Share bugs, UX friction, or feature ideas.' },
    { icon: '◎', title: 'Account context', body: 'Name and email are locked from your signed-in profile.' },
    { icon: '⎙', title: 'Screenshots', body: 'Attach screenshots when the issue is visual.' },
  ];

  return (
    <PublicPageFormShell
      eyebrow="Feedback"
      title="Help improve fitmacros"
      description="Share bugs, UX friction, feature requests, or product suggestions."
      infoTitle="Feedback route"
      infoDescription="Use this for product feedback. Billing and company inquiries should go through Contact."
      infoItems={feedbackInfoItems}
      formTitle="Send us feedback"
      formDescription="Tell us what happened, what you expected, and where you saw it."
    >
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.hiddenField} aria-hidden="true">
          <HoneypotInputControl value={values.honeypot} onChange={handleChange} />
        </div>
        <div className={styles.fieldGrid}>
          <PublicFormField label="Name" name="name" value={values.name} onChange={handleChange} error={errors.name} required disabled placeholder="Your name or alias" />
          <PublicFormField label="Email" name="email" type="email" value={signedInEmail} onChange={handleChange} error={errors.email} required disabled placeholder="you@example.com" />
        </div>
        <PublicFormField label="Category" name="feedbackType" as="select" options={feedbackTypeOptions} value={values.feedbackType} onChange={handleChange} error={errors.feedbackType} required disabled={submitting} placeholder="Choose a category" />
        <PublicFormField label="Message" name="message" as="textarea" rows={6} value={values.message} onChange={handleChange} error={errors.message} required disabled={submitting} placeholder="What should we improve?" />
        <PublicFormField label="Attachment" name="attachments" as="attachments" allowAttachments attachments={attachments} onAttachmentsChange={setAttachments} attachmentError={attachmentError} onAttachmentErrorChange={setAttachmentError} attachmentHelp={getPublicSubmissionAttachmentHelpText()} accept={PUBLIC_SUBMISSION_ATTACHMENT_ACCEPT} disabled={submitting} attachmentLabel="Choose files" />
        <PublicBotProtection ref={botProtectionRef} action="feedback_submit" onTokenChange={setTurnstileToken} resetSignal={turnstileResetSignal} />
        <PublicFormSubmitState error={error} success={success} />
        <div className={styles.actionRow}>
          <Button type="submit" disabled={submitting}>{submitting && turnstileConfigured && !turnstileToken ? 'Checking…' : submitting ? 'Sending…' : 'Submit'}</Button>
        </div>
      </form>
    </PublicPageFormShell>
  );
}
