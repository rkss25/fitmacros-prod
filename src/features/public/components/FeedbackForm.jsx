import { useMemo, useState } from 'react';
import Button from '../../../components/ui/Button';
import { useAuthUser } from '../../../stores/authStore.selectors';
import { useSavedProfile } from '../../../stores/profileStore.selectors';
import { HoneypotInputControl } from '../../../components/ui/SharedFormControls';
import PublicFormField from './PublicFormField';
import PublicFormSubmitState from './PublicFormSubmitState';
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

function getProfileAlias(profile = {}) {
  return String(profile?.preferredName || profile?.displayName || '').trim();
}

function getSignedInSubmissionName({ alias = '', email = '' } = {}) {
  return alias || email || 'Signed-in user';
}

export default function FeedbackForm({ onSignIn = null, pathname = '/feedback' }) {
  const user = useAuthUser();
  const savedProfile = useSavedProfile();
  const turnstileConfigured = isTurnstileConfiguredOnClient();
  const signedInEmail = String(user?.email || '').trim();
  const profileAlias = getProfileAlias(savedProfile);
  const initialState = useMemo(
    () => ({ name: getSignedInSubmissionName({ alias: profileAlias, email: signedInEmail }), email: signedInEmail, feedbackType: '', message: '', honeypot: '' }),
    [profileAlias, signedInEmail]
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

  function handleChange(event) {
    const { name, value } = event.target;
    if (!name) return;
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const submission = {
      ...values,
      name: getSignedInSubmissionName({ alias: profileAlias, email: signedInEmail }),
      email: signedInEmail,
    };
    const nextErrors = validateFeedbackSubmission(submission);
    setErrors(nextErrors);
    setError('');
    setSuccess('');
    setAttachmentError('');
    if (Object.keys(nextErrors).length) return;
    if (turnstileConfigured && !turnstileToken) {
      setError('Please complete the bot protection check before sending feedback.');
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

    const result = await submitFeedback({ ...submission, route: pathname, userAgent: typeof navigator === 'undefined' ? '' : navigator.userAgent, attachments: serializedAttachments, turnstileToken });
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
      setTurnstileToken('');
      setTurnstileResetSignal((value) => value + 1);
      return;
    }
    setSuccess(serializedAttachments.length > 0 ? 'Thanks — your feedback and attachments were sent with your account context included.' : 'Thanks — your feedback was sent with your account context included.');
    setValues((current) => ({ ...initialState, name: current.name, email: current.email }));
    setAttachments([]);
    setTurnstileToken('');
    setTurnstileResetSignal((value) => value + 1);
  }

  if (!user) {
    return (
      <PublicPageFormShell title="Feedback works best with account context" description="fitmacros prefers product feedback from signed-in users so bug reports and feature requests arrive with enough context to be useful.">
        <div className={styles.signInPrompt}>
          <p className={styles.signInCopy}>Sign in first, then come back here to send a bug report, feature request, UX note, or general product suggestion.</p>
          <div>
            <Button onClick={() => onSignIn?.('/login')}>Sign in to continue</Button>
          </div>
        </div>
      </PublicPageFormShell>
    );
  }

  return (
    <PublicPageFormShell title="Send product feedback" description="Use Feedback for bugs, product suggestions, UX friction, and feature requests. Business or billing inquiries belong in Contact.">
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.hiddenField} aria-hidden="true">
          <HoneypotInputControl value={values.honeypot} onChange={handleChange} />
        </div>
        <div className={styles.authInfo}>
          <span className={styles.authLabel}>Signed in email</span>
          <span className={styles.authValue}>{signedInEmail || 'Email unavailable'}</span>
        </div>
        <PublicFormField label="Feedback type" name="feedbackType" as="select" options={feedbackTypeOptions} value={values.feedbackType} onChange={handleChange} error={errors.feedbackType} required disabled={submitting} placeholder="Choose a feedback type" />
        <PublicFormField label="Message" name="message" as="textarea" rows={7} value={values.message} onChange={handleChange} error={errors.message} required allowAttachments attachments={attachments} onAttachmentsChange={setAttachments} attachmentError={attachmentError} onAttachmentErrorChange={setAttachmentError} attachmentHelp={getPublicSubmissionAttachmentHelpText()} accept={PUBLIC_SUBMISSION_ATTACHMENT_ACCEPT} disabled={submitting} />
        <PublicBotProtection action="feedback_submit" onTokenChange={setTurnstileToken} resetSignal={turnstileResetSignal} />
        <PublicFormSubmitState error={error} success={success} />
        <div className={styles.actionRow}>
          <Button type="submit" disabled={submitting}>{submitting ? 'Sending…' : 'Send feedback'}</Button>
        </div>
      </form>
    </PublicPageFormShell>
  );
}
