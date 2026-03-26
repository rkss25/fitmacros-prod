import { typography } from '../../styles/typography';

export const compactControlTypographyStyle = {
  ...typography.eyebrow,
};

export const compactSecondaryButtonStyle = {
  minHeight: 34,
  padding: '0 14px',
  borderRadius: 'var(--radius-md)',
  ...typography.buttonMuted,
  gap: 7,
  boxShadow: 'var(--shadow-sm)',
};

export const quickAddInlineButtonStyle = {
  minWidth: 'fit-content',
  padding: '0 14px 0 11px',
  gap: 7,
  borderRadius: 'var(--radius-md)',
};

export const quickAddInlineIconStyle = {
  width: 15,
  height: 15,
  minWidth: 15,
  minHeight: 15,
  display: 'grid',
  placeItems: 'center',
  borderRadius: 999,
  color: 'var(--type-color-button)',
  flexShrink: 0,
};

export const inlineFilterRowStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  flexWrap: 'wrap',
  minWidth: 0,
};

export const inlineFilterOptionWrapStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
};

export const inlineFilterDividerStyle = {
  color: 'var(--type-color-eyebrow)',
  fontSize: 'var(--type-size-caption)',
};

export const inlineFilterButtonStyle = {
  border: 'none',
  background: 'transparent',
  padding: 0,
  color: 'var(--type-color-control-muted)',
  ...typography.controlMuted,
  cursor: 'pointer',
};

export const inlineFilterButtonActiveStyle = {
  color: 'var(--type-color-control)',
  fontWeight: 'var(--font-weight-semibold)',
};

export const compactActionIconConfig = {
  buttonSize: 28,
  iconSize: 15,
  strokeWidth: 2.15,
  dividerHeight: 18,
  dividerMargin: 6,
  borderRadius: 999,
};

export const compactActionButtonWrapStyle = {
  width: compactActionIconConfig.buttonSize,
  height: compactActionIconConfig.buttonSize,
  minWidth: compactActionIconConfig.buttonSize,
  minHeight: compactActionIconConfig.buttonSize,
  display: 'grid',
  placeItems: 'center',
  flexShrink: 0,
};

export const compactActionDividerStyle = {
  width: 1,
  height: compactActionIconConfig.dividerHeight,
  background: 'color-mix(in srgb, var(--divider) 88%, transparent)',
  flexShrink: 0,
  margin: `0 ${compactActionIconConfig.dividerMargin}px`,
};

export const compactHeaderControlsWrapStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: 0,
  flexShrink: 0,
  minHeight: compactActionIconConfig.buttonSize,
};

export const compactActionMenuConfig = {
  triggerButtonSize: compactActionIconConfig.buttonSize,
  triggerIconSize: compactActionIconConfig.iconSize,
  triggerStrokeWidth: compactActionIconConfig.strokeWidth,
  itemIconSize: 15,
  itemIconWrapSize: 16,
  itemLabelStyle: compactControlTypographyStyle,
  itemDescriptionStyle: {
    ...typography.helper,
  },
};

export const sharedSurfaceButtonStyle = {
  minHeight: 34,
  padding: '0 14px',
  borderRadius: 'var(--radius-md)',
  borderWidth: 1,
  borderStyle: 'solid',
  borderColor: 'var(--border)',
  background: 'var(--surface-elevated)',
  color: 'var(--type-color-button)',
  ...typography.buttonMuted,
  boxShadow: 'var(--shadow-sm)',
};

export const interactiveIconButtonStateStyles = {
  hoverBackground:
    'color-mix(in srgb, var(--accent) 12%, var(--surface-elevated))',
  hoverBorderColor: 'color-mix(in srgb, var(--accent) 30%, var(--divider))',
  hoverBoxShadow:
    '0 0 0 1px color-mix(in srgb, var(--accent) 8%, transparent) inset, var(--shadow-sm)',
  pressedBackground:
    'color-mix(in srgb, var(--accent) 16%, var(--surface-elevated))',
  pressedBorderColor: 'color-mix(in srgb, var(--accent) 38%, var(--divider))',
  pressedBoxShadow:
    '0 0 0 1px color-mix(in srgb, var(--accent) 10%, transparent) inset, var(--shadow-sm)',
};


export const subtleHighlightSurfaceStyle = {
  background: 'var(--surface-highlight-subtle)',
  borderColor: 'var(--border-highlight-subtle)',
  boxShadow: 'var(--shadow-highlight-subtle)',
};

export const subtleHighlightSurfaceHoverStyle = {
  background: 'var(--surface-highlight-subtle-hover)',
  borderColor: 'var(--border-highlight-subtle-hover)',
  boxShadow: 'var(--shadow-highlight-subtle)',
};

export const compactSegmentedOptionStyles = {
  minHeight: 24,
  padding: '0 10px',
  borderWidth: 1,
  borderStyle: 'solid',
  borderColor: 'color-mix(in srgb, var(--divider) 88%, transparent)',
  borderRadius: 'var(--radius-md)',
  background: 'var(--surface-strong)',
  color: 'var(--type-color-control-muted)',
  ...compactControlTypographyStyle,
  cursor: 'pointer',
  outline: 'none',
  boxShadow: 'none',
  WebkitAppearance: 'none',
  appearance: 'none',
  WebkitTapHighlightColor: 'transparent',
  transition:
    'background-color 160ms ease, color 160ms ease, border-color 160ms ease, opacity 160ms ease',
};

export const compactSegmentedOptionActiveStyles = {
  ...subtleHighlightSurfaceStyle,
  color: 'var(--type-color-control)',
};

export const compactSegmentedOptionDisabledStyles = {
  cursor: 'not-allowed',
  opacity: 0.56,
  boxShadow: 'none',
};

export const optionButtonStyle = {
  minHeight: 24,
  padding: '0 10px',
  borderWidth: 1,
  borderStyle: 'solid',
  borderColor: 'var(--border-option-button)',
  borderRadius: 'var(--radius-md)',
  background: 'var(--surface-option-button)',
  color: 'var(--type-color-option-button)',
  ...typography.optionButton,
  cursor: 'pointer',
  outline: 'none',
  boxShadow: 'none',
  WebkitAppearance: 'none',
  appearance: 'none',
  WebkitTapHighlightColor: 'transparent',
  transition:
    'background-color 160ms ease, color 160ms ease, border-color 160ms ease, opacity 160ms ease',
};

export const optionButtonActiveStyle = {
  ...subtleHighlightSurfaceStyle,
  color: 'var(--type-color-option-button)',
};

export const optionButtonDisabledStyle = {
  cursor: 'not-allowed',
  opacity: 0.56,
  boxShadow: 'none',
};
