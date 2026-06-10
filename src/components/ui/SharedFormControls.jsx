import { useId } from 'react';

import { getInputLimitAttributes, limitNumericInput, limitTextInput } from '../../lib/forms/inputBounds';
import {
  lockedFieldControlClassName,
  sharedSelectControlClassName,
  sharedTextEntryControlClassName,
} from './sharedFieldStyles';
import mealComposerStyles from './MealComposerForm.module.css';

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

function buildDescribedBy(...ids) {
  return ids.filter(Boolean).join(' ') || undefined;
}

export function SharedFieldBlock({
  label,
  htmlFor,
  helper = '',
  error = '',
  children,
  className = '',
  labelClassName = '',
  helperClassName = '',
}) {
  const helperId = helper && htmlFor ? `${htmlFor}-helper` : undefined;
  const errorId = error && htmlFor ? `${htmlFor}-error` : undefined;

  return (
    <div className={joinClassNames(mealComposerStyles.fieldBlock, className)}>
      {label ? (
        <label className={joinClassNames(mealComposerStyles.fieldLabel, labelClassName)} htmlFor={htmlFor}>
          {label}
        </label>
      ) : null}
      {children}
      {helper ? <p id={helperId} className={joinClassNames(mealComposerStyles.helperText, helperClassName)}>{helper}</p> : null}
      {error ? <p id={errorId} className={joinClassNames(mealComposerStyles.helperText, helperClassName)} role="alert">{error}</p> : null}
    </div>
  );
}

export function TextEntryControl({
  className = '',
  controlClassName = '',
  limitKey = '',
  onChange,
  onValueChange,
  value,
  helperId,
  errorId,
  invalid = false,
  ...props
}) {
  const generatedId = `text-entry-${useId().replace(/:/g, '')}`;
  const id = props.id || props.name || generatedId;
  const boundedProps = limitKey ? getInputLimitAttributes(limitKey) : {};

  function handleChange(event) {
    const nextValue = limitKey ? limitTextInput(event.target.value, limitKey) : event.target.value;
    onValueChange?.(nextValue, event);
    if (typeof onChange === 'function') {
      onChange({ ...event, target: { ...event.target, value: nextValue } });
    }
  }

  return (
    <input
      {...props}
      {...boundedProps}
      id={id}
      name={props.name || id}
      value={value}
      onChange={handleChange}
      aria-invalid={invalid || undefined}
      aria-describedby={buildDescribedBy(props['aria-describedby'], helperId, errorId)}
      className={joinClassNames(sharedTextEntryControlClassName, controlClassName, className)}
    />
  );
}

export function NumberEntryControl({
  className = '',
  controlClassName = '',
  limitKey,
  integer = false,
  value,
  onChange,
  onValueChange,
  valueAsNumber = false,
  helperId,
  errorId,
  invalid = false,
  ...props
}) {
  const generatedId = `number-entry-${useId().replace(/:/g, '')}`;
  const id = props.id || props.name || generatedId;
  const boundedProps = limitKey ? getInputLimitAttributes(limitKey) : {};

  function handleChange(event) {
    const nextValue = limitKey
      ? limitNumericInput(event.target.value, limitKey, { integer })
      : event.target.value;
    const payload = valueAsNumber && nextValue !== '' ? Number(nextValue) : nextValue;
    onValueChange?.(payload, event);
    if (typeof onChange === 'function') {
      onChange({ ...event, target: { ...event.target, value: payload } });
    }
  }

  return (
    <input
      {...props}
      {...boundedProps}
      id={id}
      name={props.name || id}
      type="number"
      inputMode={integer ? 'numeric' : 'decimal'}
      value={value}
      onChange={handleChange}
      aria-invalid={invalid || undefined}
      aria-describedby={buildDescribedBy(props['aria-describedby'], helperId, errorId)}
      className={joinClassNames(sharedTextEntryControlClassName, controlClassName, className)}
    />
  );
}

export function SelectEntryControl({
  className = '',
  controlClassName = '',
  children,
  helperId,
  errorId,
  invalid = false,
  ...props
}) {
  const generatedId = `select-entry-${useId().replace(/:/g, '')}`;
  const id = props.id || props.name || generatedId;

  return (
    <select
      {...props}
      id={id}
      name={props.name || id}
      aria-invalid={invalid || undefined}
      aria-describedby={buildDescribedBy(props['aria-describedby'], helperId, errorId)}
      className={joinClassNames(sharedSelectControlClassName, controlClassName, className)}
    >
      {children}
    </select>
  );
}

export function TextareaEntryControl({
  className = '',
  controlClassName = '',
  limitKey = '',
  onChange,
  onValueChange,
  value,
  helperId,
  errorId,
  invalid = false,
  ...props
}) {
  const generatedId = `textarea-entry-${useId().replace(/:/g, '')}`;
  const id = props.id || props.name || generatedId;
  const boundedProps = limitKey ? getInputLimitAttributes(limitKey) : {};

  function handleChange(event) {
    const nextValue = limitKey ? limitTextInput(event.target.value, limitKey) : event.target.value;
    onValueChange?.(nextValue, event);
    if (typeof onChange === 'function') {
      onChange({ ...event, target: { ...event.target, value: nextValue } });
    }
  }

  return (
    <textarea
      {...props}
      {...boundedProps}
      id={id}
      name={props.name || id}
      value={value}
      onChange={handleChange}
      aria-invalid={invalid || undefined}
      aria-describedby={buildDescribedBy(props['aria-describedby'], helperId, errorId)}
      className={joinClassNames(sharedTextEntryControlClassName, controlClassName, className)}
    />
  );
}

export function ReadOnlyEntryControl({
  className = '',
  controlClassName = '',
  value = '',
  ...props
}) {
  const generatedId = `readonly-entry-${useId().replace(/:/g, '')}`;
  const id = props.id || props.name || generatedId;

  return (
    <input
      {...props}
      id={id}
      name={props.name || id}
      className={joinClassNames(sharedTextEntryControlClassName, controlClassName, lockedFieldControlClassName, className)}
      value={value}
      readOnly
      disabled
      aria-readonly="true"
      tabIndex={-1}
    />
  );
}

