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

  const canPrepareTurnstile = Boolean(
    turnstileConfigured &&
    String(isLoggedIn ? signedInName : values.name || '').trim() &&
    String(isLoggedIn ? signedInEmail : values.email || '').trim() &&
    String(values.topic || '').trim() &&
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
      eyebrow="Contact"
      title="Let’s connect"
      titleAccent="connect"
      description="For billing, account, partnership, press, or company questions."
      formTitle="Send us a message"
      formDescription="Keep it clear and include a screenshot when it helps."
      heroImage="/brand/fitmacros-contact-hero.webp"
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
        isIdentityLocked={isLoggedIn}
      />
    </PublicPageFormShell>
  );
}
