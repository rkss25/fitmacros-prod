import { useId, useMemo } from 'react';
import { appIcons } from './appIcons';

import FormField from './FormField';
import { formatDateRangeDisplay } from '../../lib/utils/dateRange';
import { getControlA11yProps } from './sharedInputA11y';
import { sharedTextEntryControlClassName } from './sharedFieldStyles';

import styles from './FormattedDateField.module.css';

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
  className = '',
  invalid = false,
  helperId,
  errorId,
}) {
  const formattedValue = useMemo(() => formatDateRangeDisplay(value), [value]);
  const generatedId = useId();
  const inputId = id || `formatted-date-${generatedId.replace(/:/g, '')}`;
  const inputName = name || inputId;

  const field = (
    <div
      className={[styles.fieldShell, className, disabled ? styles.disabled : ''].filter(Boolean).join(' ')}
      data-date-field-disabled={disabled ? 'true' : 'false'}
      data-field-state={disabled ? 'disabled' : 'editable'}
      aria-disabled={disabled ? 'true' : undefined}
    >
      <div aria-hidden="true" className={styles.formattedValue}>
        {formattedValue || placeholder}
      </div>

      <span className={styles.iconWrap} aria-hidden="true">
        <appIcons.controls.calendar size={14} strokeWidth={2.1} />
      </span>

      <input
        id={inputId}
        name={inputName}
        type="date"
        value={value}
        min={min}
        max={max}
        onChange={(event) => {
          if (disabled) return;
          onChange?.(clampDateToBounds(event.target.value, min, max));
        }}
        {...getControlA11yProps({
          describedBy: undefined,
          helperId,
          errorId,
          invalid,
          ariaLabel: ariaLabel || label || 'Select date',
        })}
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
        className={[sharedTextEntryControlClassName, styles.nativeInputOverlay].join(' ')}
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

function clampDateToBounds(value, min, max) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  if (typeof min === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(min) && value < min) {
    return min;
  }

  if (typeof max === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(max) && value > max) {
    return max;
  }

  return value;
}
