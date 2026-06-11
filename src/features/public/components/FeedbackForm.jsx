import { useEffect, useMemo, useRef, useState } from 'react';
import Button from '../../../components/ui/Button';
import { useAuthUser } from '../../../stores/authStore.selectors';
import { useSavedProfile } from '../../../stores/profileStore.selectors';
import { useResolveFeedbackAction } from '../../../stores/uiStore.selectors';
import { getPublicSubmissionProfileAlias, getSignedInPublicSubmissionName } from '../lib/publicSubmissionIdentity';
import PublicPageFormShell from './PublicPageFormShell';
import PublicSupportSubmissionForm from './PublicSupportSubmissionForm';
import { submitFeedback } from '../lib/publicSubmissionApi';
import { isTurnstileConfiguredOnClient } from '../lib/publicBotProtection';
import { serializePublicSubmissionAttachments } from '../lib/publicSubmissionAttachments';
import { validateFeedbackSubmission } from '../lib/publicSubmissionValidation';
import { feedbackTypeOptions } from '../lib/publicSubmissionSubjects';

import styles from './PublicSubmissionForm.module.css';

export default function FeedbackForm({ onSignIn = null, pathname = '/feedback' }) {
  const user = useAuthUser();
  const savedProfile = useSavedProfile();
  const resolveFeedback = useResolveFeedbackAction();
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
  const [checkingBot, setCheckingBot] = useState(false);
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
      name: signedInName,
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
      name: String(signedInName || '').trim(),
      email: signedInEmail,
    };
    const nextErrors = validateFeedbackSubmission(submission);
    setErrors(nextErrors);
    setError('');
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
        setCheckingBot(true);
        resolvedTurnstileToken = await botProtectionRef.current?.execute();
      } catch (botIssue) {
        setSubmitting(false);
        setCheckingBot(false);
        setTurnstileToken('');
        setError(String(botIssue?.message || 'Bot protection could not be completed. Please try again.'));
        return;
      }
      setCheckingBot(false);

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

    resolveFeedback({ variant: 'success', message: 'Your feedback was sent.' });
    setValues((current) => ({ ...initialState, name: current.name, email: signedInEmail }));
    setAttachments([]);
    setTurnstileToken('');
    setTurnstileResetSignal((value) => value + 1);
  }

  if (!user) {
    return (
      <PublicPageFormShell
        eyebrow="Feedback"
        title="Sign in to send feedback"
        description="Feedback is available inside fitmacros so it stays tied to the right account and workflow."
        formTitle="Open fitmacros"
        formDescription="Sign in, then use Feedback from More."
        showSocials={false}
      >
        <div className={styles.signInPrompt}>
          <p className={styles.signInCopy}>Feedback is only available for signed-in users.</p>
          <div className={styles.actionRow}>
            <Button onClick={() => onSignIn?.('/login')}>Sign in</Button>
          </div>
        </div>
      </PublicPageFormShell>
    );
  }

  return (
    <PublicPageFormShell
      eyebrow="Feedback"
      title="Help improve fitmacros"
      description="Share bugs, UX friction, and product ideas from your signed-in account. Screenshots help when something is visual."
      formTitle="Send feedback"
      formDescription="Tell us what happened, what you expected, and where you saw it."
    >
      <PublicSupportSubmissionForm
        values={values}
        errors={errors}
        submitting={submitting}
        submitLabel="Submit"
        onChange={handleChange}
        onSubmit={handleSubmit}
        categoryName="feedbackType"
        categoryOptions={feedbackTypeOptions}
        categoryError={errors.feedbackType}
        attachmentError={attachmentError}
        attachments={attachments}
        onAttachmentsChange={setAttachments}
        onAttachmentErrorChange={setAttachmentError}
        botProtectionRef={botProtectionRef}
        botAction="feedback_submit"
        onTurnstileTokenChange={setTurnstileToken}
        turnstileResetSignal={turnstileResetSignal}
        submitError={error}
        isTurnstileChecking={checkingBot && !turnstileToken}
        isIdentityLocked
      />
    </PublicPageFormShell>
  );
}
