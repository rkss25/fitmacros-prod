import { useId, useMemo } from 'react';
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
  id,
  name,
}) {
  const formattedValue = useMemo(() => formatDateRangeDisplay(value), [value]);
  const generatedId = useId();
  const inputId = id || `formatted-date-${generatedId.replace(/:/g, '')}`;
  const inputName = name || inputId;

  const field = (
    <div
      style={{
        ...fieldShellStyle,
        ...(disabled ? disabledWrapStyle : null),
      }}
      data-date-field-disabled={disabled ? 'true' : 'false'}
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
        name={inputName}
        type="date"
        value={value}
        min={min}
        max={max}
        onChange={(event) => onChange(event.target.value)}
        aria-label={ariaLabel || label || 'Select date'}
        disabled={disabled}
        onClick={(event) => event.stopPropagation()}
        onFocus={(event) => {
          if (typeof event.target.showPicker === 'function') {
            try {
              event.target.showPicker();
            } catch {
              // Some browsers expose showPicker but still block programmatic opening.
            }
          }
        }}
        className={sharedTextEntryControlClassName}
        style={nativeDateInputOverlayStyle}
      />
    </div>
  );

  if (!label) {
    return field;
  }

  return (
    <FormField label={label} helper={helper} fieldId={inputId} fieldName={inputName}>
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
  pointerEvents: 'auto',
};

const formattedValueStyle = {
  width: '100%',
  minWidth: 0,
  color: 'var(--type-color-control)',
  fontSize: 'var(--type-size-control-input)',
  fontWeight: 'var(--type-weight-control)',
  lineHeight: 'var(--line-height-tight)',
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
