import { forwardRef, useId } from 'react';

import { getInputLimitAttributes, limitNumericInput, limitTextInput } from '../../lib/forms/inputBounds';
import {
  lockedFieldControlClassName,
  sharedSelectControlClassName,
  sharedTextEntryControlClassName,
} from './sharedFieldStyles';
import mealComposerStyles from './MealComposerForm.module.css';
import { getControlA11yProps, joinClassNames } from './sharedInputA11y';


function buildSyntheticChangeEvent(event, value) {
  const target = event?.target || {};

  return {
    ...event,
    target: {
      ...target,
      id: target.id,
      name: target.name,
      type: target.type,
      value,
    },
    currentTarget: {
      ...(event?.currentTarget || target),
      id: (event?.currentTarget || target).id,
      name: (event?.currentTarget || target).name,
      type: (event?.currentTarget || target).type,
      value,
    },
  };
}

const CONTROL_VARIANT_CLASS_NAMES = {
  default: '',
  onboarding: 'fm-text-entry-control--onboarding',
};

function getControlVariantClassName(variant) {
  return CONTROL_VARIANT_CLASS_NAMES[variant] || CONTROL_VARIANT_CLASS_NAMES.default;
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
  variant = 'default',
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
      onChange(buildSyntheticChangeEvent(event, nextValue));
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
      {...getControlA11yProps({
        describedBy: props['aria-describedby'],
        helperId,
        errorId,
        invalid,
      })}
      className={joinClassNames(sharedTextEntryControlClassName, getControlVariantClassName(variant), controlClassName, className)}
    />
  );
}

export function NumberEntryControl({
  className = '',
  controlClassName = '',
  variant = 'default',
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
      onChange(buildSyntheticChangeEvent(event, payload));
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
      {...getControlA11yProps({
        describedBy: props['aria-describedby'],
        helperId,
        errorId,
        invalid,
      })}
      className={joinClassNames(sharedTextEntryControlClassName, getControlVariantClassName(variant), controlClassName, className)}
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
      {...getControlA11yProps({
        describedBy: props['aria-describedby'],
        helperId,
        errorId,
        invalid,
      })}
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
      onChange(buildSyntheticChangeEvent(event, nextValue));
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
      {...getControlA11yProps({
        describedBy: props['aria-describedby'],
        helperId,
        errorId,
        invalid,
      })}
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



export function CheckboxEntryControl({
  className = '',
  helperId,
  errorId,
  invalid = false,
  ariaLabel,
  ...props
}) {
  const generatedId = `checkbox-entry-${useId().replace(/:/g, '')}`;
  const id = props.id || props.name || generatedId;

  return (
    <input
      {...props}
      id={id}
      name={props.name || id}
      type="checkbox"
      {...getControlA11yProps({
        describedBy: props['aria-describedby'],
        helperId,
        errorId,
        invalid,
        ariaLabel,
      })}
      className={className}
    />
  );
}

export const FileEntryControl = forwardRef(function FileEntryControl({
  className = '',
  helperId,
  errorId,
  invalid = false,
  ariaLabel,
  ...props
}, ref) {
  const generatedId = `file-entry-${useId().replace(/:/g, '')}`;
  const id = props.id || props.name || generatedId;

  return (
    <input
      {...props}
      ref={ref}
      id={id}
      name={props.name || id}
      type="file"
      {...getControlA11yProps({
        describedBy: props['aria-describedby'],
        helperId,
        errorId,
        invalid,
        ariaLabel,
      })}
      className={className}
    />
  );
});

export function HoneypotInputControl({
  name = 'honeypot',
  value = '',
  onChange,
}) {
  return (
    <input
      name={name}
      value={value}
      onChange={onChange}
      tabIndex={-1}
      autoComplete="off"
      aria-hidden="true"
    />
  );
}
