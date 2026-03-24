import { useMemo, useRef } from 'react';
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
}) {
  const inputRef = useRef(null);
  const formattedValue = useMemo(() => formatDateRangeDisplay(value), [value]);

  function handleActivate() {
    if (disabled) {
      return;
    }

    const input = inputRef.current;
    if (!input) {
      return;
    }

    if (typeof input.showPicker === 'function') {
      input.showPicker();
      return;
    }

    input.focus();
    input.click();
  }

  const field = (
    <button
      type="button"
      onClick={handleActivate}
      disabled={disabled}
      style={{
        ...dateInputWrapButtonStyle,
        ...(disabled ? disabledWrapStyle : null),
      }}
      aria-label={ariaLabel || label || 'Select date'}
      title={ariaLabel || label || 'Select date'}
    >
      <input
        ref={inputRef}
        type="date"
        value={value}
        min={min}
        max={max}
        onChange={(event) => onChange(event.target.value)}
        tabIndex={-1}
        aria-hidden="true"
        disabled={disabled}
        style={hiddenNativeDateInputStyle}
      />

      <input
        type="text"
        readOnly
        value={formattedValue}
        placeholder="dd-Mmm-yyyy"
        tabIndex={-1}
        aria-hidden="true"
        style={{
          ...formattedDateInputStyle,
          ...(disabled ? disabledTextStyle : null),
        }}
      />

      <span style={dateInputIconWrapStyle} aria-hidden="true">
        <CalendarDays size={14} strokeWidth={2.1} />
      </span>
    </button>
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

const dateInputWrapButtonStyle = {
  ...standardFormControlStyle,
  position: 'relative',
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 8,
  cursor: 'pointer',
  textAlign: 'left',
};

const hiddenNativeDateInputStyle = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  opacity: 0,
  pointerEvents: 'none',
};

const formattedDateInputStyle = {
  border: 'none',
  background: 'transparent',
  padding: 0,
  width: '100%',
  minWidth: 0,
  color: 'var(--text)',
  fontSize: 'var(--font-caption)',
  fontWeight: 500,
  lineHeight: 1.2,
  outline: 'none',
  pointerEvents: 'none',
};

const dateInputIconWrapStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: 'var(--text-muted-ui)',
  flexShrink: 0,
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