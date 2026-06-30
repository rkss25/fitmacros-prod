import Button from '../../../components/ui/Button';
import { appIcons } from '../../../components/ui/appIcons';
import { HoneypotInputControl } from '../../../components/ui/SharedFormControls';
import PublicBotProtection from './PublicBotProtection';
import PublicFormField from './PublicFormField';
import {
  getPublicSubmissionAttachmentHelpText,
  PUBLIC_SUBMISSION_ATTACHMENT_ACCEPT,
} from '../lib/publicSubmissionAttachments';

import styles from './PublicSubmissionForm.module.css';

const LoadingIcon = appIcons.actions.loading;
const SendIcon = appIcons.actions.send;

function SubmitSpinnerIcon(props) {
  const { style, ...rest } = props;

  return (
    <LoadingIcon
      {...rest}
      style={{
        display: 'block',
        transformOrigin: 'center',
        animation: 'fitmacros-spinner-rotate 0.9s linear infinite',
        ...(style || {}),
      }}
    />
  );
}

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
        placeholder=""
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
        attachmentLabel="Click to upload or drag and drop"
      />

      <PublicBotProtection
        ref={botProtectionRef}
        action={botAction}
        onTokenChange={onTurnstileTokenChange}
        resetSignal={turnstileResetSignal}
      />

      <div className={styles.actionRow}>
        <Button variant="primary" type="submit" disabled={submitting} className={styles.submitButton} aria-busy={submitting ? 'true' : undefined} size="medium" shape="rounded">
          <span>{submitLabel}</span>
          <span className={styles.submitIconSlot} aria-hidden="true">
            {submitting ? (
              <SubmitSpinnerIcon className={styles.submitSpinner} size={16} strokeWidth={2.2} />
            ) : (
              <SendIcon className={styles.submitSendIcon} size={16} strokeWidth={2.2} />
            )}
          </span>
        </Button>
      </div>
    </form>
  );
}
