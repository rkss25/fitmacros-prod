import { typography } from '../../styles/typography';
import { controlStyle, readOnlyControlStyle } from './FormField';

export const formFieldBlockStyle = {
  display: 'grid',
  gap: 4,
  minWidth: 0,
  alignContent: 'start',
};

export const formFieldLabelStyle = {
  ...typography.miniCardLabel,
};

export const formFieldSupportRowStyle = {
  minHeight: 15,
  display: 'flex',
  alignItems: 'flex-start',
};

export const formFieldSupportTextStyle = {
  ...typography.helperSoft,
};

export const editableFieldControlStyle = {
  ...controlStyle,
  background: 'var(--surface-strong)',
  borderColor: 'var(--divider)',
  boxShadow: 'none',
  color: 'var(--type-color-control)',
};

export const standardFormControlStyle = {
  ...editableFieldControlStyle,
  minHeight: 36,
  height: 36,
  padding: '6px 10px',
  ...typography.control,
};

export const lockedFieldControlStyle = {
  ...readOnlyControlStyle,
  minHeight: 36,
  height: 36,
  padding: '6px 10px',
  ...typography.controlMuted,
  background: 'var(--surface-alt)',
  borderColor: 'var(--divider)',
  boxShadow: 'none',
  opacity: 1,
};

export const lockedSelectFieldControlStyle = {
  ...lockedFieldControlStyle,
  WebkitTextFillColor: 'var(--type-color-control-muted)',
  appearance: 'none',
};

// FILE: /src/components/ui/sharedFieldStyles.js
