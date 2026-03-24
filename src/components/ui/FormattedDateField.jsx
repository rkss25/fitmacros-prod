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
      try {
        input.showPicker();
        return;
      } catch {
        // Some mobile browsers expose the API but still require the native
        // input interaction path. Fall through to focus/click.
      }
    }

    input.focus({ preventScroll: true });
    input.click();
  }

  const field = (
    <div
      style={{
        ...dateInputWrapStyle,
        ...(disabled ? disabledWrapStyle : null),
      }}
    >
      <input
        ref={inputRef}
        type="date"
        value={value}
        min={min}
        max={max}
        onChange={(event) => onChange(event.target.value)}
        aria-label={ariaLabel || label || 'Select date'}
        title={ariaLabel || label || 'Select date'}
        disabled={disabled}
        onClick={handleActivate}
        onFocus={handleActivate}
        style={nativeDateInputOverlayStyle}
      />

      <div
        aria-hidden="true"
        style={{
          ...formattedDateDisplayStyle,
          ...(disabled ? disabledTextStyle : null),
        }}
      >
        <span style={formattedDateTextStyle}>
          {formattedValue || 'dd-Mmm-yyyy'}
        </span>
        <span style={dateInputIconWrapStyle}>
          <CalendarDays size={14} strokeWidth={2.1} />
        </span>
      </div>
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

const dateInputWrapStyle = {
  ...standardFormControlStyle,
  position: 'relative',
  width: '100%',
  minHeight: 36,
  overflow: 'hidden',
};

const nativeDateInputOverlayStyle = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  opacity: 0,
  appearance: 'none',
  WebkitAppearance: 'none',
  cursor: 'pointer',
  zIndex: 1,
};

const formattedDateDisplayStyle = {
  width: '100%',
  minWidth: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 8,
  pointerEvents: 'none',
};

const formattedDateTextStyle = {
  minWidth: 0,
  flex: 1,
  color: 'var(--text)',
  fontSize: 'var(--font-caption)',
  fontWeight: 500,
  lineHeight: 1.2,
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
