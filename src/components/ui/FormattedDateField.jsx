import { useId, useMemo, useRef } from 'react';
import { CalendarDays } from 'lucide-react';

import FormField from './FormField';
import { formatDateRangeDisplay } from '../../lib/utils/dateRange';
import {
  sharedTextEntryControlClassName,
  standardFormControlStyle,
} from './sharedFieldStyles';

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

  function openDatePicker() {
    if (disabled || !inputRef.current) {
      return;
    }

    const input = inputRef.current;

    if (typeof input.showPicker === 'function') {
      try {
        input.showPicker();
        return;
      } catch {}
    }

    input.focus({ preventScroll: true });

    try {
      input.click();
    } catch {}
  }

  function handleFieldKeyDown(event) {
    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }

    event.preventDefault();
    openDatePicker();
  }

  const field = (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      onClick={openDatePicker}
      onKeyDown={handleFieldKeyDown}
      style={{
        ...fieldShellStyle,
        ...(disabled ? disabledWrapStyle : null),
      }}
      aria-label={ariaLabel || label || 'Select date'}
      title={ariaLabel || label || 'Select date'}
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
        type="date"
        value={value}
        min={min}
        max={max}
        onChange={(event) => onChange(event.target.value)}
        aria-label={ariaLabel || label || 'Select date'}
        disabled={disabled}
        onClick={(event) => event.stopPropagation()}
        className={sharedTextEntryControlClassName}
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
};

const nativeDateInputOverlayStyle = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  opacity: 0,
  cursor: 'pointer',
  border: 'none',
  background: 'transparent',
  color: 'transparent',
  caretColor: 'transparent',
  fontSize: 'var(--type-size-control-input)',
  lineHeight: 'var(--line-height-tight)',
  pointerEvents: 'none',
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
