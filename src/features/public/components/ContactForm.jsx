import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuthUser } from '../../../stores/authStore.selectors';
import { useSavedProfile } from '../../../stores/profileStore.selectors';
import { useResolveFeedbackAction } from '../../../stores/uiStore.selectors';
import { getPublicSubmissionProfileAlias, getSignedInPublicSubmissionName } from '../lib/publicSubmissionIdentity';
import PublicPageFormShell from './PublicPageFormShell';
import PublicSupportSubmissionForm from './PublicSupportSubmissionForm';
import { submitContactInquiry } from '../lib/publicSubmissionApi';
import { isTurnstileConfiguredOnClient } from '../lib/publicBotProtection';
import { serializePublicSubmissionAttachments } from '../lib/publicSubmissionAttachments';
import { validateContactSubmission } from '../lib/publicSubmissionValidation';
import { contactTopicOptions } from '../lib/publicSubmissionSubjects';

export default function ContactForm() {
  const user = useAuthUser();
  const savedProfile = useSavedProfile();
  const resolveFeedback = useResolveFeedbackAction();
  const isLoggedIn = Boolean(user);
  const turnstileConfigured = isTurnstileConfiguredOnClient();
  const signedInEmail = String(user?.email || '').trim();
  const profileAlias = getPublicSubmissionProfileAlias(savedProfile);
  const signedInName = getSignedInPublicSubmissionName({ alias: profileAlias, email: signedInEmail });
  const initialState = useMemo(
    () => ({ name: isLoggedIn ? signedInName : '', email: isLoggedIn ? signedInEmail : '', topic: '', message: '', honeypot: '' }),
    [isLoggedIn, signedInEmail, signedInName]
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
    if (!isLoggedIn) return;
    setValues((current) => ({
      ...current,
      name: signedInName,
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
      name: String(isLoggedIn ? signedInName : values.name || '').trim(),
      email: String(isLoggedIn ? signedInEmail : values.email || '').trim(),
    };
    const nextErrors = validateContactSubmission(submission);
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

    const result = await submitContactInquiry({ ...submission, attachments: serializedAttachments, turnstileToken: resolvedTurnstileToken });
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
      setTurnstileToken('');
      setTurnstileResetSignal((value) => value + 1);
      return;
    }

    resolveFeedback({ variant: 'success', message: 'Your message was sent.' });
    setValues((current) => ({ ...initialState, name: isLoggedIn ? current.name : '', email: isLoggedIn ? signedInEmail : current.email }));
    setAttachments([]);
    setTurnstileToken('');
    setTurnstileResetSignal((value) => value + 1);
  }

  return (
    <PublicPageFormShell
      eyebrow="Contact us"
      title="How can we help?"
      description="For billing, account, business, and company questions. Keep it clear and attach a screenshot when it helps."
      formTitle="Send us a message"
      formDescription="We’ll send a confirmation to the email on this form."
    >
      <PublicSupportSubmissionForm
        values={values}
        errors={errors}
        submitting={submitting}
        submitLabel="Submit"
        onChange={handleChange}
        onSubmit={handleSubmit}
        categoryName="topic"
        categoryOptions={contactTopicOptions}
        categoryError={errors.topic}
        attachmentError={attachmentError}
        attachments={attachments}
        onAttachmentsChange={setAttachments}
        onAttachmentErrorChange={setAttachmentError}
        botProtectionRef={botProtectionRef}
        botAction="contact_submit"
        onTurnstileTokenChange={setTurnstileToken}
        turnstileResetSignal={turnstileResetSignal}
        submitError={error}
        isTurnstileChecking={checkingBot && !turnstileToken}
        isIdentityLocked={isLoggedIn}
      />
    </PublicPageFormShell>
  );
}
