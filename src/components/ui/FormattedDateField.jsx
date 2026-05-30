import { useId, useMemo } from 'react';
import { appIcons } from './appIcons';

import FormField from './FormField';
import { formatDateRangeDisplay } from '../../lib/utils/dateRange';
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
          onChange?.(event.target.value);
        }}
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
