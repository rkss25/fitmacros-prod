import { useState, useRef } from 'react';
import { Maximize2, Minimize2, Paperclip, X } from 'lucide-react';
import {
  sharedSelectControlClassName,
  sharedTextEntryControlClassName,
} from '../../../components/ui/sharedInputClasses';

export default function PublicFormField({
  label,
  name,
  value,
  onChange,
  error = '',
  as = 'input',
  options = [],
  rows = 5,
  type = 'text',
  placeholder = '',
  required = false,
  disabled = false,
  allowAttachments = false,
  attachments = [],
  onAttachmentsChange = null,
}) {
  const [expanded, setExpanded] = useState(false);
  const fileInputRef = useRef(null);

  const sharedProps = {
    name,
    value,
    onChange,
    placeholder,
    disabled,
    'aria-invalid': Boolean(error),
  };

  let control = null;

  if (as === 'textarea') {
    const textareaStyle = {
      ...fieldStyle,
      ...(error ? errorFieldStyle : null),
      resize: 'none',
      minHeight: expanded ? 280 : undefined,
      transition: 'min-height 0.2s ease',
    };

    control = (
      <div style={textareaWrapStyle}>
        <textarea {...sharedProps} className="fm-textarea-control" rows={expanded ? 14 : rows} style={textareaStyle} />
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          style={expandBtnStyle}
          aria-label={expanded ? 'Collapse message box' : 'Expand message box'}
          title={expanded ? 'Collapse' : 'Expand'}
        >
          {expanded
            ? <Minimize2 size={14} strokeWidth={2} />
            : <Maximize2 size={14} strokeWidth={2} />}
        </button>
      </div>
    );
  } else if (as === 'select') {
    control = (
      <select {...sharedProps} className={sharedSelectControlClassName} style={{ ...fieldStyle, ...(error ? errorFieldStyle : null) }}>
        <option value="">Choose one</option>
        {options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    );
  } else {
    control = <input {...sharedProps} className={sharedTextEntryControlClassName} type={type} style={{ ...fieldStyle, ...(error ? errorFieldStyle : null) }} />;
  }

  function handleFileSelect(event) {
    const files = Array.from(event.target.files || []);
    if (!files.length || !onAttachmentsChange) return;
    const newAttachments = files.map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      file,
      name: file.name,
      size: file.size,
    }));
    onAttachmentsChange([...attachments, ...newAttachments]);
    // Reset input so same file can be re-selected
    event.target.value = '';
  }

  function removeAttachment(id) {
    if (onAttachmentsChange) {
      onAttachmentsChange(attachments.filter((a) => a.id !== id));
    }
  }

  function formatFileSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  return (
    <div style={shellStyle}>
      <span style={labelStyle}>{label}{required ? ' *' : ''}</span>
      {control}
      {allowAttachments ? (
        <div style={attachmentAreaStyle}>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            style={attachBtnStyle}
          >
            <Paperclip size={14} strokeWidth={2} />
            <span>Attach file</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleFileSelect}
            style={{ display: 'none' }}
            accept="image/*,.pdf,.txt,.doc,.docx,.csv,.json,.log,.zip"
          />
          {attachments.length > 0 ? (
            <div style={attachmentListStyle}>
              {attachments.map((att) => (
                <div key={att.id} style={attachmentChipStyle}>
                  <Paperclip size={12} strokeWidth={2} style={{ flexShrink: 0 }} />
                  <span style={attachmentNameStyle}>{att.name}</span>
                  <span style={attachmentSizeStyle}>{formatFileSize(att.size)}</span>
                  <button type="button" onClick={() => removeAttachment(att.id)} style={attachmentRemoveStyle} aria-label={`Remove ${att.name}`}>
                    <X size={12} strokeWidth={2.5} />
                  </button>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
      {error ? <span style={errorStyle}>{error}</span> : null}
    </div>
  );
}

const shellStyle = { display: 'grid', gap: 6 };
const labelStyle = { fontSize: 'var(--type-size-label)', fontWeight: 'var(--font-weight-medium)', color: 'var(--text)' };
const fieldStyle = {
  width: '100%', boxSizing: 'border-box', minHeight: 44, borderRadius: 12, border: '1px solid var(--border-strong)',
  background: 'var(--surface)', color: 'var(--text)', padding: '12px 14px', fontFamily: 'inherit', fontSize: 'var(--type-size-control-input)', lineHeight: 'var(--line-height-tight)',
};
const errorFieldStyle = { borderColor: 'var(--danger)' };
const errorStyle = { color: 'var(--danger)', fontSize: 'var(--type-size-caption)' };

// Textarea wrapper for expand button positioning
const textareaWrapStyle = { position: 'relative' };
const expandBtnStyle = {
  position: 'absolute', top: 8, right: 8,
  width: 28, height: 28, borderRadius: 8,
  border: '1px solid var(--border)', background: 'var(--surface)',
  color: 'var(--text-muted)', cursor: 'pointer',
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  padding: 0,
};

// Attachment styles
const attachmentAreaStyle = { display: 'grid', gap: 8 };
const attachBtnStyle = {
  display: 'inline-flex', alignItems: 'center', gap: 6,
  padding: '6px 12px', borderRadius: 8,
  border: '1px solid var(--border)', background: 'transparent',
  color: 'var(--text-muted)', fontSize: 13, fontWeight: 500,
  fontFamily: 'inherit', cursor: 'pointer', width: 'fit-content',
};
const attachmentListStyle = { display: 'grid', gap: 6 };
const attachmentChipStyle = {
  display: 'inline-flex', alignItems: 'center', gap: 8,
  padding: '6px 10px', borderRadius: 8,
  border: '1px solid var(--border)', background: 'var(--bg)',
  fontSize: 13, color: 'var(--text)',
};
const attachmentNameStyle = { flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
const attachmentSizeStyle = { fontSize: 11, color: 'var(--text-muted)', flexShrink: 0 };
const attachmentRemoveStyle = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  width: 20, height: 20, borderRadius: 999,
  border: 'none', background: 'transparent', color: 'var(--text-muted)',
  cursor: 'pointer', padding: 0, flexShrink: 0,
};
