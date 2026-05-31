export default function PublicFormField({
  label,
  id,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  rows = 5,
  options = [],
  error = '',
  expanded = false,
  onToggleExpanded = null,
  attachmentLabel = '',
  attachments = [],
  onAttachmentChange = null,
  onAttachmentRemove = null,
  attachmentError = '',
  maxFiles = 0,
  accept = '',
}) {
  const isTextarea = type === 'textarea';
  const isSelect = type === 'select';
  const fieldId = id || name;
  const describedBy = error ? `${fieldId}-error` : undefined;

  return (
    <label className="fm-public-form-field" htmlFor={fieldId}>
      <span className="fm-public-form-field__label">{label}</span>

      {isTextarea ? (
        <div className={expanded ? 'fm-public-form-field__textarea-wrap fm-public-form-field__textarea-wrap--expanded' : 'fm-public-form-field__textarea-wrap'}>
          <textarea
            id={fieldId}
            name={name}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            rows={expanded ? Math.max(rows, 10) : rows}
            aria-describedby={describedBy}
            className="input-control fm-public-form-field__control fm-public-form-field__textarea"
          />
          {onToggleExpanded ? (
            <button type="button" className="fm-public-form-field__expand" onClick={onToggleExpanded}>
              {expanded ? 'Collapse' : 'Expand'}
            </button>
          ) : null}
        </div>
      ) : isSelect ? (
        <select
          id={fieldId}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          aria-describedby={describedBy}
          className="input-control fm-public-form-field__control"
        >
          {options.map((option) => (
            <option key={option.value || option.label} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={fieldId}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          aria-describedby={describedBy}
          className="input-control fm-public-form-field__control"
        />
      )}

      {attachmentLabel && onAttachmentChange ? (
        <div className="fm-public-form-field__attachments">
          <label className="fm-public-form-field__attachment-button">
            {attachmentLabel}
            <input
              className="fm-public-form-field__file-input"
              type="file"
              multiple={maxFiles !== 1}
              accept={accept}
              onChange={onAttachmentChange}
            />
          </label>

          {attachments.length > 0 ? (
            <div className="fm-public-form-field__attachment-list">
              {attachments.map((file, index) => (
                <span key={`${file.name}-${index}`} className="fm-public-form-field__attachment-chip">
                  <span>{file.name}</span>
                  {onAttachmentRemove ? (
                    <button
                      type="button"
                      className="fm-public-form-field__attachment-remove"
                      onClick={() => onAttachmentRemove(index)}
                      aria-label={`Remove ${file.name}`}
                    >
                      ×
                    </button>
                  ) : null}
                </span>
              ))}
            </div>
          ) : null}

          {attachmentError ? <span className="fm-public-form-field__attachment-error">{attachmentError}</span> : null}
        </div>
      ) : null}

      {error ? <span id={`${fieldId}-error`} className="fm-public-form-field__error">{error}</span> : null}
    </label>
  );
}
