import Text from './Text';
import { typography } from '../../styles/typography';
import { sharedTextEntryControlClassName } from './sharedInputClasses';

export default function FormField({
  label,
  helper,
  children,
  vertical = true,
}) {
  return (
    <div style={fieldStyle}>
      <div style={labelRowStyle}>
        <Text variant="eyebrow" style={labelStyle}>
          {label}
        </Text>
      </div>

      <div style={vertical ? controlWrapStyle : inlineControlWrapStyle}>
        {children}
      </div>

      {helper ? (
        <Text variant="helper" style={helperStyle}>
          {helper}
        </Text>
      ) : null}
    </div>
  );
}

export const controlStyle = {
  width: '100%',
  minHeight: 36,
  padding: '6px 10px',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--divider)',
  background: 'var(--surface-strong)',
  color: 'var(--text)',
  outline: 'none',
  boxSizing: 'border-box',
  fontSize: 'var(--type-size-control-input)',
  fontWeight: 'var(--type-weight-control)',
  lineHeight: 'var(--line-height-tight)',
  color: 'var(--type-color-control)',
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

const labelStyle = {
  minWidth: 0,
};

const helperStyle = {};

export const sharedTextEntryControlProps = { className: sharedTextEntryControlClassName };

const controlWrapStyle = { display: 'grid' };
const inlineControlWrapStyle = { display: 'flex', alignItems: 'center' };

// FILE: /src/components/ui/FormField.jsx
