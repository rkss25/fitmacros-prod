import { useMemo, useState } from 'react';
import Button from '../../../components/ui/Button';
import { useAuthUser } from '../../../stores/authStore.selectors';
import PublicFormField from './PublicFormField';
import PublicFormSubmitState from './PublicFormSubmitState';
import PublicPageFormShell from './PublicPageFormShell';
import { submitFeedback } from '../lib/publicSubmissionApi';
import { validateFeedbackSubmission } from '../lib/publicSubmissionValidation';
import { feedbackTypeOptions } from '../lib/publicSubmissionSubjects';

export default function FeedbackForm({ onSignIn = null, pathname = '/feedback' }) {
  const user = useAuthUser();
  const initialState = useMemo(() => ({
    name: user?.displayName || '',
    email: user?.email || '',
    feedbackType: '',
    message: '',
    honeypot: '',
  }), [user?.displayName, user?.email]);
  const [values, setValues] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateFeedbackSubmission(values);
    setErrors(nextErrors);
    setError('');
    setSuccess('');
    if (Object.keys(nextErrors).length) return;
    setSubmitting(true);
    const result = await submitFeedback({ ...values, route: pathname, userAgent: typeof navigator === 'undefined' ? '' : navigator.userAgent });
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setSuccess('Thanks — your feedback was sent with your account context attached.');
    setValues((current) => ({ ...initialState, name: current.name, email: current.email }));
  }

  if (!user) {
    return (
      <PublicPageFormShell
        title="Feedback works best with account context"
        description="fitmacros prefers product feedback from signed-in users so bug reports and feature requests arrive with enough context to be useful."
      >
        <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>Sign in first, then come back here to send a bug report, feature request, UX note, or general product suggestion.</p>
          <div>
            <Button onClick={() => onSignIn?.('/login')}>Sign in to continue</Button>
          </div>
        </div>
      </PublicPageFormShell>
    );
  }

  return (
    <PublicPageFormShell
      title="Send product feedback"
      description="Use Feedback for bugs, product suggestions, UX friction, and feature requests. Business or billing inquiries belong in Contact."
    >
      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 'var(--space-2)' }}>
        <div style={{ display: 'none' }} aria-hidden="true">
          <input name="honeypot" value={values.honeypot} onChange={handleChange} tabIndex={-1} autoComplete="off" />
        </div>
        <PublicFormField label="Name or nickname" name="name" value={values.name} onChange={handleChange} error={errors.name} required />
        <PublicFormField label="Email" name="email" type="email" value={values.email} onChange={handleChange} error={errors.email} required />
        <PublicFormField label="Feedback type" name="feedbackType" as="select" options={feedbackTypeOptions} value={values.feedbackType} onChange={handleChange} error={errors.feedbackType} required />
        <PublicFormField label="Message" name="message" as="textarea" rows={7} value={values.message} onChange={handleChange} error={errors.message} required />
        <PublicFormSubmitState error={error} success={success} />
        <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
          <Button type="submit" disabled={submitting}>{submitting ? 'Sending…' : 'Send feedback'}</Button>
        </div>
      </form>
    </PublicPageFormShell>
  );
}
