import { useState } from 'react';
import Button from '../../../components/ui/Button';
import PublicFormField from './PublicFormField';
import PublicFormSubmitState from './PublicFormSubmitState';
import PublicPageFormShell from './PublicPageFormShell';
import { submitContactInquiry } from '../lib/publicSubmissionApi';
import { validateContactSubmission } from '../lib/publicSubmissionValidation';
import { contactTopicOptions } from '../lib/publicSubmissionSubjects';

const initialState = { name: '', email: '', topic: '', message: '', accountContext: '', honeypot: '' };

export default function ContactForm() {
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
    const nextErrors = validateContactSubmission(values);
    setErrors(nextErrors);
    setError('');
    setSuccess('');
    if (Object.keys(nextErrors).length) return;
    setSubmitting(true);
    const result = await submitContactInquiry(values);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setSuccess('Your message has been sent. Use Support Center for self-serve help while you wait.');
    setValues(initialState);
  }

  return (
    <PublicPageFormShell
      title="Contact fitmacros"
      description="Use this for billing, account, business, partnership, press, or general company inquiries. Product ideas belong in Feedback."
    >
      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 'var(--space-2)' }}>
        <div style={{ display: 'none' }} aria-hidden="true">
          <input name="honeypot" value={values.honeypot} onChange={handleChange} tabIndex={-1} autoComplete="off" />
        </div>
        <PublicFormField label="Name" name="name" value={values.name} onChange={handleChange} error={errors.name} required />
        <PublicFormField label="Email" name="email" type="email" value={values.email} onChange={handleChange} error={errors.email} required />
        <PublicFormField label="Topic" name="topic" as="select" options={contactTopicOptions} value={values.topic} onChange={handleChange} error={errors.topic} required />
        <PublicFormField label="Existing account context (optional)" name="accountContext" value={values.accountContext} onChange={handleChange} placeholder="Account email or a short note" />
        <PublicFormField label="Message" name="message" as="textarea" rows={7} value={values.message} onChange={handleChange} error={errors.message} required />
        <PublicFormSubmitState error={error} success={success} />
        <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
          <Button type="submit" disabled={submitting}>{submitting ? 'Sending…' : 'Send message'}</Button>
        </div>
      </form>
    </PublicPageFormShell>
  );
}
