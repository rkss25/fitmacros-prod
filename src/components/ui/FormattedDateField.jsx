import { useId, useMemo, useRef } from 'react';
import { CalendarDays } from 'lucide-react';

import FormField from './FormField';
import { formatDateRangeDisplay } from '../../lib/utils/dateRange';
import { standardFormControlStyle } from './sharedFieldStyles';

export default function FormattedDateField({
  label = null,
  value,
  onChange,
  helper = '',
  min,
  max,
  ariaLabel,
  disabled = false,
  placeholder = 'dd-Mmm-yyyy',
}) {
  const formattedValue = useMemo(() => formatDateRangeDisplay(value), [value]);
  const inputId = useId();
  const inputRef = useRef(null);


  const field = (
    <div
      className="formatted-date-field"
      style={{
        ...fieldShellStyle,
        ...(disabled ? disabledWrapStyle : null),
      }}
    >
      <div
        aria-hidden="true"
        style={{
          ...formattedValueStyle,
          ...(disabled ? disabledTextStyle : null),
        }}
      >
        {formattedValue || placeholder}
      </div>

      <span style={dateInputIconWrapStyle} aria-hidden="true">
        <CalendarDays size={14} strokeWidth={2.1} />
      </span>

      <input
        id={inputId}
        ref={inputRef}
        className="formatted-date-field__native"
        type="date"
        value={value}
        min={min}
        max={max}
        onChange={(event) => onChange(event.target.value)}
        onClick={(event) => event.stopPropagation()}
        onFocus={() => {
          if (disabled || !inputRef.current) {
            return;
          }

          if (typeof inputRef.current.showPicker === 'function') {
            try {
              inputRef.current.showPicker();
            } catch {}
          }
        }}
        aria-label={ariaLabel || label || 'Select date'}
        disabled={disabled}
        title={ariaLabel || label || 'Select date'}
        style={nativeDateInputOverlayStyle}
      />
    </div>
  );

  if (!label) {
    return field;
  }

  return (
    <FormField label={label} helper={helper}>
      {field}
    </FormField>
  );
}

const fieldShellStyle = {
  ...standardFormControlStyle,
  position: 'relative',
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 8,
  cursor: 'pointer',
  textAlign: 'left',
  overflow: 'hidden',
  isolation: 'isolate',
};

const nativeDateInputOverlayStyle = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  zIndex: 2,
  opacity: 0,
  cursor: 'pointer',
  border: 'none',
  background: 'transparent',
  color: 'transparent',
  caretColor: 'transparent',
  appearance: 'none',
  WebkitAppearance: 'none',
  pointerEvents: 'auto',
};

const formattedValueStyle = {
  width: '100%',
  minWidth: 0,
  color: 'var(--text)',
  fontSize: 'var(--font-caption)',
  fontWeight: 500,
  lineHeight: 1.2,
  pointerEvents: 'none',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

const dateInputIconWrapStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: 'var(--text-muted-ui)',
  flexShrink: 0,
  pointerEvents: 'none',
};

const disabledWrapStyle = {
  cursor: 'default',
  background: 'var(--surface-alt)',
  color: 'var(--text-muted)',
};

const disabledTextStyle = {
  color: 'var(--text-muted)',
};

// FILE: /src/components/ui/FormattedDateField.jsx
