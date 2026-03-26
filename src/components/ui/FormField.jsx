import { Children, cloneElement, isValidElement, useId } from 'react';

import Text from './Text';
import { typography } from '../../styles/typography';
import { sharedTextEntryControlClassName } from './sharedInputClasses';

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
    <div style={fieldStyle}>
      <div style={labelRowStyle}>
        {labelIsPlainText ? (
          <label htmlFor={resolvedFieldId} style={labelElementStyle}>
            <Text as="span" variant="eyebrow" style={labelStyle}>
              {label}
            </Text>
          </label>
        ) : (
          <Text variant="eyebrow" style={labelStyle}>
            {label}
          </Text>
        )}
      </div>

      <div style={vertical ? controlWrapStyle : inlineControlWrapStyle}>{control}</div>

      {helper ? (
        helperIsPlainText ? (
          <Text id={helperId} variant="helper" style={helperStyle}>
            {helper}
          </Text>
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

export const controlStyle = {
  width: '100%',
  minHeight: 36,
  padding: '6px 10px',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--divider)',
  background: 'var(--surface-strong)',
  color: 'var(--type-color-control)',
  outline: 'none',
  boxSizing: 'border-box',
  fontSize: 'var(--type-size-control-input)',
  fontWeight: 'var(--type-weight-control)',
  lineHeight: 'var(--line-height-tight)',
  boxShadow: 'none',
};

export const readOnlyControlStyle = {
  ...controlStyle,
  cursor: 'default',
  background: 'var(--surface-alt)',
  borderColor: 'var(--divider)',
  boxShadow: 'none',
  WebkitTextFillColor: 'var(--type-color-control-muted)',
  color: 'var(--type-color-control-muted)',
};

const fieldStyle = {
  display: 'grid',
  alignContent: 'start',
  gap: 4,
  minHeight: 'auto',
};

const labelRowStyle = {
  minHeight: 14,
  display: 'flex',
  alignItems: 'center',
};

const labelElementStyle = {
  minWidth: 0,
  display: 'inline-flex',
  alignItems: 'center',
};

const labelStyle = {
  minWidth: 0,
};

const helperStyle = {};

export const sharedTextEntryControlProps = { className: sharedTextEntryControlClassName };

const controlWrapStyle = { display: 'grid' };
const inlineControlWrapStyle = { display: 'flex', alignItems: 'center' };
