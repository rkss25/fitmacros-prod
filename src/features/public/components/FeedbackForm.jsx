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

  const canPrepareTurnstile = Boolean(
    turnstileConfigured &&
    signedInName &&
    signedInEmail &&
    String(values.feedbackType || '').trim() &&
    String(values.message || '').trim()
  );

  useEffect(() => {
    if (!canPrepareTurnstile || turnstileToken || submitting) return undefined;
    let cancelled = false;

    botProtectionRef.current?.prepare()
      .then((token) => {
        if (!cancelled && token) setTurnstileToken(token);
      })
      .catch(() => {
        if (!cancelled) setTurnstileToken('');
      });

    return () => {
      cancelled = true;
    };
  }, [canPrepareTurnstile, submitting, turnstileToken]);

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

    let resolvedTurnstileToken = turnstileToken;
    if (turnstileConfigured && !resolvedTurnstileToken) {
      try {
        resolvedTurnstileToken = await botProtectionRef.current?.execute();
      } catch (botIssue) {
        setSubmitting(false);
        setTurnstileToken('');
        setError(String(botIssue?.message || 'We could not submit securely. Please try again.'));
        return;
      }

      if (!resolvedTurnstileToken) {
        setSubmitting(false);
        setTurnstileToken('');
        setError('We could not submit securely. Please try again.');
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
      title="Help us improve"
      titleAccent="improve"
      description="Tell us what felt unclear, broken, or worth improving."
      formTitle="Share your feedback"
      formDescription="Spot something confusing, broken, or worth improving? Send it here."
      heroImage="/brand/fitmacros-feedback-hero.webp"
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
        isIdentityLocked
      />
    </PublicPageFormShell>
  );
}
