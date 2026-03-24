import { useMemo } from 'react';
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
  const formattedValue = useMemo(() => formatDateRangeDisplay(value), [value]);

  const field = (
    <div
      style={{
        ...fieldShellStyle,
        ...(disabled ? disabledShellStyle : null),
      }}
      aria-disabled={disabled}
    >
      <div
        aria-hidden="true"
        style={{
          ...formattedValueWrapStyle,
          ...(disabled ? disabledValueWrapStyle : null),
        }}
      >
        <span
          style={{
            ...formattedValueTextStyle,
            ...(formattedValue ? null : placeholderTextStyle),
            ...(disabled ? disabledTextStyle : null),
          }}
        >
          {formattedValue || 'dd-Mmm-yyyy'}
        </span>

        <span style={dateInputIconWrapStyle} aria-hidden="true">
          <CalendarDays size={14} strokeWidth={2.1} />
        </span>
      </div>

      <input
        type="date"
        value={value}
        min={min}
        max={max}
        onChange={(event) => onChange(event.target.value)}
        aria-label={ariaLabel || label || 'Select date'}
        title={ariaLabel || label || 'Select date'}
        disabled={disabled}
        style={{
          ...nativeDateInputOverlayStyle,
          ...(disabled ? disabledNativeInputOverlayStyle : null),
        }}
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
  padding: 0,
  overflow: 'hidden',
};

const formattedValueWrapStyle = {
  width: '100%',
  height: '100%',
  minHeight: 36,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 8,
  padding: '6px 10px',
};

const formattedValueTextStyle = {
  minWidth: 0,
  color: 'var(--text)',
  fontSize: 'var(--font-caption)',
  fontWeight: 500,
  lineHeight: 1.2,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
};

const placeholderTextStyle = {
  color: 'var(--text-muted)',
};

const dateInputIconWrapStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: 'var(--text-muted-ui)',
  flexShrink: 0,
};

const nativeDateInputOverlayStyle = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  margin: 0,
  border: 'none',
  opacity: 0.01,
  cursor: 'pointer',
  WebkitAppearance: 'none',
  appearance: 'none',
};

const disabledShellStyle = {
  background: 'var(--surface-alt)',
  color: 'var(--text-muted)',
};

const disabledValueWrapStyle = {
  cursor: 'default',
};

const disabledTextStyle = {
  color: 'var(--text-muted)',
};

const disabledNativeInputOverlayStyle = {
  cursor: 'default',
};

// FILE: /src/components/ui/FormattedDateField.jsx
