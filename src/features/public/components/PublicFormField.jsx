import { appIcons } from '../../../components/ui/appIcons';
import TapFeedbackButton from '../../../components/ui/TapFeedbackButton';
import { FileEntryControl, SelectEntryControl, TextareaEntryControl, TextEntryControl } from '../../../components/ui/SharedFormControls';
import { preparePublicSubmissionAttachmentDrafts } from '../lib/publicSubmissionAttachments';

function normalizePublicFormOption(option) {
  if (typeof option === 'string') {
    return { value: option, label: option, disabled: false };
  }

  const value = String(option?.value ?? option?.label ?? '').trim();
  const label = String(option?.label ?? option?.value ?? '').trim();

  return {
    value,
    label,
    disabled: Boolean(option?.disabled),
  };
}

export default function PublicFormField({
  label,
  hideLabel = false,
  id,
  name,
  type = 'text',
  as = '',
  value,
  onChange,
  placeholder,
  required = false,
  disabled = false,
  locked = false,
  rows = 5,
  options = [],
  error = '',
  expanded = false,
  onToggleExpanded = null,
  allowAttachments = false,
  attachmentLabel = 'Add attachment',
  attachments = [],
  onAttachmentChange = null,
  onAttachmentsChange = null,
  onAttachmentRemove = null,
  attachmentError = '',
  attachmentHelp = '',
  onAttachmentErrorChange = null,
  maxFiles = 3,
  accept = '',
}) {
  const resolvedType = as || type;
  const isTextarea = resolvedType === 'textarea';
  const isSelect = resolvedType === 'select';
  const isAttachmentsOnly = resolvedType === 'attachments';
  const fieldId = id || name;
  const errorId = error ? `${fieldId}-error` : '';
  const attachmentErrorId = attachmentError ? `${fieldId}-attachment-error` : '';
  const describedBy = [errorId, attachmentErrorId].filter(Boolean).join(' ') || undefined;
  const effectiveOnAttachmentChange = onAttachmentChange || (async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';

    const result = await preparePublicSubmissionAttachmentDrafts({
      currentAttachments: attachments,
      files,
      maxFiles,
    });

    onAttachmentsChange?.(result.attachments);
    onAttachmentErrorChange?.(result.error || '');
  });
  const effectiveOnAttachmentRemove = onAttachmentRemove || ((index) => {
    onAttachmentsChange?.(attachments.filter((_, attachmentIndex) => attachmentIndex !== index));
    onAttachmentErrorChange?.('');
  });
  const normalizedOptions = options.map(normalizePublicFormOption).filter((option) => option.value || option.label);
  const hasEmptyOption = normalizedOptions.some((option) => option.value === '');
  const selectPlaceholder = placeholder ?? '';
  const shouldRenderAttachments = Boolean(
    (isAttachmentsOnly || allowAttachments) && (onAttachmentChange || onAttachmentsChange)
  );

  return (
    <label className="fm-public-form-field" htmlFor={fieldId}>
      <span className={hideLabel ? 'fm-public-form-field__label fm-public-form-field__label--hidden' : 'fm-public-form-field__label'}>{label}</span>

      {isAttachmentsOnly ? null : isTextarea ? (
        <div className={expanded ? 'fm-public-form-field__textarea-wrap fm-public-form-field__textarea-wrap--expanded' : 'fm-public-form-field__textarea-wrap'}>
          <TextareaEntryControl
            id={fieldId}
            name={name}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            readOnly={locked}
            data-locked={locked ? 'true' : undefined}
            rows={expanded ? Math.max(rows, 10) : rows}
            invalid={Boolean(error)}
            aria-describedby={describedBy}
            className={locked ? 'input-control fm-public-form-field__control fm-public-form-field__control--locked fm-public-form-field__textarea' : 'input-control fm-public-form-field__control fm-public-form-field__textarea'}
          />
          {onToggleExpanded ? (
            <TapFeedbackButton className="fm-public-form-field__expand" onClick={onToggleExpanded} disabled={disabled}>
              {expanded ? 'Collapse' : 'Expand'}
            </TapFeedbackButton>
          ) : null}
        </div>
      ) : isSelect ? (
        <span className="fm-public-form-field__select-wrap">
          <SelectEntryControl
            id={fieldId}
            name={name}
            value={value}
            onChange={onChange}
            required={required}
            disabled={disabled}
            invalid={Boolean(error)}
            aria-describedby={describedBy}
            className="input-control fm-public-form-field__control fm-public-form-field__select"
          >
            {required && !hasEmptyOption ? (
              <option value="" disabled aria-label={selectPlaceholder || `${label || 'Option'} not selected`}>
                {selectPlaceholder}
              </option>
            ) : null}
            {normalizedOptions.map((option) => (
              <option key={option.value || option.label} value={option.value} disabled={option.disabled}>
                {option.label}
              </option>
            ))}
          </SelectEntryControl>
          <appIcons.forms.selectExpand className="fm-public-form-field__select-icon" size={18} strokeWidth={2} aria-hidden="true" />
        </span>
      ) : (
        <TextEntryControl
          id={fieldId}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={locked ? 'input-control fm-public-form-field__control fm-public-form-field__control--locked' : 'input-control fm-public-form-field__control'}
          readOnly={locked}
          data-locked={locked ? 'true' : undefined}
        />
      )}

      {shouldRenderAttachments ? (
        <div className="fm-public-form-field__attachments">
          <div className="fm-public-form-field__attachment-box">
            <label className="fm-public-form-field__attachment-button">
              <appIcons.forms.uploadAttachment className="fm-public-form-field__attachment-icon" size={30} strokeWidth={2} aria-hidden="true" />
              <span className="fm-public-form-field__attachment-copy">
                <strong>{attachmentLabel}</strong>
                {attachmentHelp ? <span>{attachmentHelp}</span> : null}
              </span>
              <FileEntryControl
                className="fm-public-form-field__file-input"
                multiple={maxFiles !== 1}
                accept={accept}
                onChange={effectiveOnAttachmentChange}
                disabled={disabled}
                ariaLabel={attachmentLabel}
              />
            </label>

            {attachments.length > 0 ? (
              <div className="fm-public-form-field__attachment-list">
                {attachments.map((file, index) => (
                  <span key={`${file.name}-${index}`} className="fm-public-form-field__attachment-chip">
                    <span>{file.name}</span>
                    <TapFeedbackButton
                      className="fm-public-form-field__attachment-remove"
                      onClick={() => effectiveOnAttachmentRemove(index)}
                      aria-label={`Remove ${file.name}`}
                      disabled={disabled}
                    >
                      ×
                    </TapFeedbackButton>
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          {attachmentError ? <span id={attachmentErrorId} className="fm-public-form-field__attachment-error">{attachmentError}</span> : null}
        </div>
      ) : null}

      {error ? <span id={errorId} className="fm-public-form-field__error">{error}</span> : null}
    </label>
  );
}
