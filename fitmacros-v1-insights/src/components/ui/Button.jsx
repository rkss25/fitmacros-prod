import useInteractiveSurfaceState from '../../lib/hooks/useInteractiveSurfaceState';
import { typography } from '../../styles/typography';

import {
  compactSecondaryButtonStyle,
  compactUtilityButtonStyle,
  sharedCompactUtilitySurfaceButtonStyle,
  sharedSurfaceButtonStyle,
} from './sharedButtonStyles';

export default function Button({
  children,
  onClick,
  type = 'button',
  disabled = false,
  fullWidth = false,
  variant = 'primary',
  noPressEffect = false,
  compact = false,
  style = {},
  title,
  ...restProps
}) {
  const { hovered, pressed, interactionHandlers } = useInteractiveSurfaceState({ disabled });

  const variantStyle =
    variant === 'secondary'
      ? secondaryButtonStyle
      : variant === 'ghost'
        ? ghostButtonStyle
        : variant === 'premium'
          ? premiumButtonStyle
          : variant === 'compactUtility'
            ? compactUtilitySurfaceButtonStyle
            : primaryButtonStyle;

  const interactiveStyle =
    !disabled && variant === 'secondary'
      ? pressed
        ? secondaryButtonPressedStyle
        : hovered
          ? secondaryButtonHoverStyle
          : null
      : !disabled && variant === 'compactUtility'
        ? pressed
          ? compactUtilityButtonPressedStyle
          : hovered
            ? compactUtilityButtonHoverStyle
            : null
        : null;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      data-no-press={noPressEffect ? 'true' : 'false'}
      {...interactionHandlers}
      {...restProps}
      title={title}
      style={{
        ...baseButtonStyle,
        width: fullWidth ? '100%' : 'auto',
        ...(compact ? compactSecondaryButtonStyle : null),
        ...(variant === 'compactUtility' ? compactUtilityButtonStyle : null),
        ...variantStyle,
        ...interactiveStyle,
        ...(disabled ? disabledButtonStyle : null),
        ...style,
      }}
    >
      {children}
    </button>
  );
}

const baseButtonStyle = {
  minHeight: 36,
  padding: '0 12px',
  borderRadius: 'var(--radius-md)',
  borderWidth: 1,
  borderStyle: 'solid',
  borderColor: 'transparent',
  cursor: 'pointer',
  ...typography.button,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 7,
  boxShadow: 'none',
  whiteSpace: 'nowrap',
  textDecoration: 'none',
  transition:
    'background-color 180ms ease, color 180ms ease, border-color 180ms ease, box-shadow 180ms ease, opacity 180ms ease',
};

const primaryButtonStyle = {
  background: 'var(--button-bg)',
  color: 'var(--button-text)',
  WebkitTextFillColor: 'var(--button-text)',
  borderWidth: 1,
  borderStyle: 'solid',
  borderColor: 'transparent',
};

const premiumButtonStyle = {
  background:
    'linear-gradient(180deg, var(--premium) 0%, color-mix(in srgb, var(--premium) 72%, #111827) 100%)',
  color: 'var(--button-text)',
  WebkitTextFillColor: 'var(--button-text)',
  borderWidth: 1,
  borderStyle: 'solid',
  borderColor: 'transparent',
};

const secondaryButtonStyle = {
  ...sharedSurfaceButtonStyle,
};

const secondaryButtonHoverStyle = {
  background: 'color-mix(in srgb, var(--accent) 8%, var(--surface-elevated))',
  borderColor: 'color-mix(in srgb, var(--accent) 26%, var(--border))',
  boxShadow: '0 0 0 1px color-mix(in srgb, var(--accent) 10%, transparent) inset, var(--shadow-sm)',
};

const secondaryButtonPressedStyle = {
  background: 'color-mix(in srgb, var(--accent) 12%, var(--surface-elevated))',
  borderColor: 'color-mix(in srgb, var(--accent) 34%, var(--border))',
  boxShadow: '0 0 0 1px color-mix(in srgb, var(--accent) 12%, transparent) inset, var(--shadow-sm)',
};

const ghostButtonStyle = {
  background: 'transparent',
  color: 'var(--type-color-button)',
  WebkitTextFillColor: 'var(--type-color-button)',
  borderWidth: 1,
  borderStyle: 'solid',
  borderColor: 'transparent',
  boxShadow: 'none',
};

const disabledButtonStyle = {
  cursor: 'not-allowed',
  background: 'var(--surface-alt)',
  color: 'var(--text-disabled)',
  WebkitTextFillColor: 'var(--text-disabled)',
  borderWidth: 1,
  borderStyle: 'solid',
  borderColor: 'var(--divider)',
  opacity: 0.72,
  boxShadow: 'none',
};

const compactUtilitySurfaceButtonStyle = {
  ...sharedCompactUtilitySurfaceButtonStyle,
};

const compactUtilityButtonHoverStyle = {
  background: 'color-mix(in srgb, var(--accent) 8%, var(--surface-strong))',
  borderColor: 'color-mix(in srgb, var(--accent) 30%, var(--divider))',
  boxShadow: '0 0 0 1px color-mix(in srgb, var(--accent) 8%, transparent) inset, var(--shadow-sm)',
};

const compactUtilityButtonPressedStyle = {
  background: 'color-mix(in srgb, var(--accent) 12%, var(--surface-strong))',
  borderColor: 'color-mix(in srgb, var(--accent) 38%, var(--divider))',
  boxShadow: '0 0 0 1px color-mix(in srgb, var(--accent) 10%, transparent) inset, var(--shadow-sm)',
};
