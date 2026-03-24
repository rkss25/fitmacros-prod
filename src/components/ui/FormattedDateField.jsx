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
  placeholder = 'dd-Mmm-yyyy',
}) {
  const inputRef = useRef(null);
  const formattedValue = useMemo(() => formatDateRangeDisplay(value), [value]);
  const accessibleLabel = ariaLabel || label || 'Select date';

  function openPicker() {
    if (disabled) {
      return;
    }

    const input = inputRef.current;
    if (!input) {
      return;
    }

    try {
      if (typeof input.showPicker === 'function') {
        input.showPicker();
        return;
      }
    } catch {
      // Some browsers expose showPicker but throw when unavailable.
    }

    input.focus({ preventScroll: true });
    input.click();
  }

  const field = (
    <div style={fieldShellStyle}>
      <input
        ref={inputRef}
        type="date"
        value={value}
        min={min}
        max={max}
        onChange={(event) => onChange(event.target.value)}
        aria-label={accessibleLabel}
        disabled={disabled}
        style={{
          ...nativeDateInputStyle,
          ...(disabled ? disabledNativeInputStyle : null),
        }}
      />

      <button
        type="button"
        onClick={openPicker}
        disabled={disabled}
        aria-label={accessibleLabel}
        title={accessibleLabel}
        style={{
          ...triggerSurfaceStyle,
          ...(disabled ? disabledTriggerSurfaceStyle : null),
        }}
      >
        <span
          aria-hidden="true"
          style={{
            ...formattedValueStyle,
            ...(disabled ? disabledTextStyle : null),
          }}
        >
          {formattedValue || placeholder}
        </span>

        <span style={dateInputIconWrapStyle} aria-hidden="true">
          <CalendarDays size={14} strokeWidth={2.1} />
        </span>
      </button>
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
  position: 'relative',
  width: '100%',
};

const nativeDateInputStyle = {
  ...standardFormControlStyle,
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  margin: 0,
  zIndex: 3,
  opacity: 0.025,
  cursor: 'pointer',
  background: 'transparent',
  color: 'transparent',
  WebkitTextFillColor: 'transparent',
  fontSize: 16,
  paddingRight: 36,
};

const disabledNativeInputStyle = {
  cursor: 'default',
};

const triggerSurfaceStyle = {
  ...standardFormControlStyle,
  position: 'relative',
  zIndex: 1,
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 8,
  cursor: 'pointer',
  textAlign: 'left',
  overflow: 'hidden',
};

const disabledTriggerSurfaceStyle = {
  cursor: 'default',
  background: 'var(--surface-alt)',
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

const disabledTextStyle = {
  color: 'var(--text-muted)',
};

// FILE: /src/components/ui/FormattedDateField.jsx
