import Button from '../../../components/ui/Button';
import { HoneypotInputControl } from '../../../components/ui/SharedFormControls';
import PublicBotProtection from './PublicBotProtection';
import PublicFormField from './PublicFormField';
import PublicFormSubmitState from './PublicFormSubmitState';
import {
  getPublicSubmissionAttachmentHelpText,
  PUBLIC_SUBMISSION_ATTACHMENT_ACCEPT,
} from '../lib/publicSubmissionAttachments';

import styles from './PublicSubmissionForm.module.css';

export default function PublicSupportSubmissionForm({
  values,
  errors = {},
  submitting = false,
  submitLabel = 'Submit',
  onChange,
  onSubmit,
  categoryName,
  categoryOptions,
  categoryError = '',
  attachmentError = '',
  attachments = [],
  onAttachmentsChange,
  onAttachmentErrorChange,
  botProtectionRef,
  botAction,
  onTurnstileTokenChange,
  turnstileResetSignal,
  submitError = '',
  isTurnstileChecking = false,
  isIdentityLocked = false,
}) {
  return (
    <form onSubmit={onSubmit} className={styles.form}>
      <div className={styles.hiddenField} aria-hidden="true">
        <HoneypotInputControl value={values.honeypot} onChange={onChange} />
      </div>

      <div className={styles.fieldGrid}>
        <PublicFormField
          label="Name"
          name="name"
          value={values.name}
          onChange={onChange}
          error={errors.name}
          required
          disabled={submitting && !isIdentityLocked}
          locked={isIdentityLocked}
          placeholder="Your name or alias"
        />
        <PublicFormField
          label="Email"
          name="email"
          type="email"
          value={values.email}
          onChange={onChange}
          error={errors.email}
          required
          disabled={submitting && !isIdentityLocked}
          locked={isIdentityLocked}
          placeholder="you@example.com"
        />
      </div>

      <PublicFormField
        label="Category"
        name={categoryName}
        as="select"
        options={categoryOptions}
        value={values[categoryName]}
        onChange={onChange}
        error={categoryError}
        required
        disabled={submitting}
        placeholder="Choose a category"
      />

      <PublicFormField
        label="Message"
        name="message"
        as="textarea"
        rows={6}
        value={values.message}
        onChange={onChange}
        error={errors.message}
        required
        disabled={submitting}
        placeholder="Type here.."
      />

      <PublicFormField
        label="Attachment"
        name="attachments"
        as="attachments"
        allowAttachments
        attachments={attachments}
        onAttachmentsChange={onAttachmentsChange}
        attachmentError={attachmentError}
        onAttachmentErrorChange={onAttachmentErrorChange}
        attachmentHelp={getPublicSubmissionAttachmentHelpText()}
        accept={PUBLIC_SUBMISSION_ATTACHMENT_ACCEPT}
        disabled={submitting}
        attachmentLabel="Click to upload"
      />

      <PublicBotProtection
        ref={botProtectionRef}
        action={botAction}
        onTokenChange={onTurnstileTokenChange}
        resetSignal={turnstileResetSignal}
      />

      <PublicFormSubmitState error={submitError} />

      <div className={styles.actionRow}>
        <Button type="submit" disabled={submitting}>{isTurnstileChecking ? 'Checking…' : submitting ? 'Sending…' : submitLabel}</Button>
      </div>
    </form>
  );
}
