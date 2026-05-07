import { Children, cloneElement, isValidElement, useId } from 'react';

import { sharedTextEntryControlClassName } from './sharedInputClasses';

import styles from './FormField.module.css';

export default function FormField({
  label,
  helper,
  children,
  vertical = true,
  fieldId,
  fieldName,
}) {
  const generatedFieldId = useId();
  const resolvedFieldId = fieldId || `form-field-${generatedFieldId.replace(/:/g, '')}`;
  const resolvedFieldName = fieldName || resolvedFieldId;
  const labelIsPlainText = typeof label === 'string';
  const helperIsPlainText = typeof helper === 'string';
  const helperId = helper ? `${resolvedFieldId}-helper` : undefined;

  const control = injectControlSemantics(children, {
    fieldId: resolvedFieldId,
    fieldName: resolvedFieldName,
    label,
    helperId,
  });

  return (
    <div className={styles.field}>
      <div className={styles.labelRow}>
        {labelIsPlainText ? (
          <label htmlFor={resolvedFieldId} className={styles.labelElement}>
            <span className={styles.labelText}>{label}</span>
          </label>
        ) : (
          <span className={styles.labelText}>{label}</span>
        )}
      </div>

      <div className={vertical ? styles.controlWrap : styles.inlineControlWrap}>{control}</div>

      {helper ? (
        helperIsPlainText ? (
          <p id={helperId} className={styles.helperText}>
            {helper}
          </p>
        ) : (
          <div id={helperId}>{helper}</div>
        )
      ) : null}
    </div>
  );
}

function injectControlSemantics(children, { fieldId, fieldName, label, helperId }) {
  const childArray = Children.toArray(children);
  let injected = false;

  const nextChildren = childArray.map((child) => {
    if (!isValidElement(child) || injected) {
      return child;
    }

    if (typeof child.type === 'string') {
      const elementType = child.type;
      if (elementType === 'input' || elementType === 'select' || elementType === 'textarea') {
        injected = true;
        return enhanceControlElement(child, { fieldId, fieldName, label, helperId });
      }
    }

    const nested = findAndEnhanceFirstControl(child, { fieldId, fieldName, label, helperId });
    if (nested.found) {
      injected = true;
      return nested.element;
    }

    return child;
  });

  return nextChildren.length === 1 ? nextChildren[0] : nextChildren;
}

function findAndEnhanceFirstControl(element, semantics) {
  if (!isValidElement(element)) {
    return { element, found: false };
  }

  const childNodes = Children.toArray(element.props?.children);
  if (!childNodes.length) {
    return { element, found: false };
  }

  let found = false;
  const nextChildren = childNodes.map((child) => {
    if (found || !isValidElement(child)) {
      return child;
    }

    if (typeof child.type === 'string') {
      const elementType = child.type;
      if (elementType === 'input' || elementType === 'select' || elementType === 'textarea') {
        found = true;
        return enhanceControlElement(child, semantics);
      }
    }

    const nested = findAndEnhanceFirstControl(child, semantics);
    if (nested.found) {
      found = true;
      return nested.element;
    }

    return child;
  });

  if (!found) {
    return { element, found: false };
  }

  return {
    element: cloneElement(element, { children: nextChildren.length === 1 ? nextChildren[0] : nextChildren }),
    found: true,
  };
}

function enhanceControlElement(element, { fieldId, fieldName, label, helperId }) {
  const props = element.props || {};
  const nextProps = {};

  if (!props.id) {
    nextProps.id = fieldId;
  }
  if (!props.name) {
    nextProps.name = fieldName;
  }
  if (!props['aria-label'] && typeof label === 'string') {
    nextProps['aria-label'] = label;
  }
  if (helperId) {
    nextProps['aria-describedby'] = [props['aria-describedby'], helperId].filter(Boolean).join(' ') || undefined;
  }

  return cloneElement(element, nextProps);
}

export const controlClassName = styles.control;
export const readOnlyControlClassName = [styles.control, styles.readOnlyControl].join(' ');
export const sharedTextEntryControlProps = { className: sharedTextEntryControlClassName };
