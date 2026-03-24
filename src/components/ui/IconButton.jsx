import { useState } from 'react';
import {
  compactActionButtonWrapStyle,
  compactActionIconConfig,
  interactiveIconButtonStateStyles,
} from './sharedButtonStyles';

const BUTTON_VARIANTS = {
  plain: {
    width: compactActionButtonWrapStyle.width,
    height: compactActionButtonWrapStyle.height,
    minWidth: compactActionButtonWrapStyle.minWidth,
    minHeight: compactActionButtonWrapStyle.minHeight,
    borderRadius: compactActionIconConfig.borderRadius,
    borderColor: 'transparent',
    background: 'transparent',
  },
  ghost: {
    width: 24,
    height: 24,
    minWidth: 24,
    minHeight: 24,
    borderRadius: 'var(--radius-sm)',
    borderColor: 'transparent',
    background: 'transparent',
  },
  secondary: {
    width: 28,
    height: 28,
    minWidth: 28,
    minHeight: 28,
    borderRadius: 'var(--radius-md)',
    borderColor: 'var(--divider)',
    background: 'var(--surface-strong)',
  },
  tonal: {
    width: 28,
    height: 28,
    minWidth: 28,
    minHeight: 28,
    borderRadius: 'var(--radius-md)',
    borderColor: 'var(--divider)',
    background: 'var(--surface-alt)',
  },
  danger: {
    width: 28,
    height: 28,
    minWidth: 28,
    minHeight: 28,
    borderRadius: 'var(--radius-md)',
    borderColor: 'var(--danger-border)',
    background: 'var(--danger-soft)',
    color: 'var(--danger)',
  },
  round: {
    width: 28,
    height: 28,
    minWidth: 28,
    minHeight: 28,
    borderRadius: 999,
    borderColor: 'var(--divider)',
    background: 'var(--surface-strong)',
  },
};

export default function IconButton({
  icon: Icon,
  onClick,
  disabled = false,
  title,
  active = false,
  size = compactActionIconConfig.iconSize,
  strokeWidth = compactActionIconConfig.strokeWidth,
  noPressEffect = false,
  variant = 'plain',
  preventPointerFocus = false,
  allowCustomSize = false,
  style = {},
}) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pressed, setPressed] = useState(false);
  const variantStyle = BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.plain;
  const showHoverState = !disabled && (hovered || focused);
  const showPressedState = !disabled && pressed;
  const resolvedSize = allowCustomSize ? size : compactActionIconConfig.iconSize;

  function handlePointerDown(event) {
    if (preventPointerFocus) {
      event.preventDefault();
    }

    if (!disabled) {
      setPressed(true);
    }
  }

  function clearPressed() {
    setPressed(false);
  }

  function handleClick(event) {
    onClick?.(event);
    event.currentTarget.blur();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      onMouseDown={handlePointerDown}
      onPointerDown={handlePointerDown}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        clearPressed();
      }}
      onFocus={() => setFocused(true)}
      onBlur={() => {
        setFocused(false);
        clearPressed();
      }}
      onMouseUp={clearPressed}
      onPointerUp={clearPressed}
      onPointerCancel={clearPressed}
      disabled={disabled}
      title={title}
      aria-label={title}
      aria-pressed={active ? 'true' : undefined}
      data-no-press={noPressEffect ? 'true' : 'false'}
      style={{
        ...baseButtonStyle,
        ...variantStyle,
        ...(showHoverState ? interactiveStateStyle : null),
        ...(showPressedState ? pressedStateStyle : null),
        ...(disabled ? disabledButtonStyle : null),
        ...style,
      }}
    >
      <Icon
        size={resolvedSize}
        width={resolvedSize}
        height={resolvedSize}
        strokeWidth={strokeWidth}
      />
    </button>
  );
}

const baseButtonStyle = {
  padding: 0,
  borderWidth: 1,
  borderStyle: 'solid',
  borderColor: 'transparent',
  background: 'transparent',
  color: 'var(--text)',
  display: 'grid',
  placeItems: 'center',
  cursor: 'pointer',
  flexShrink: 0,
  boxShadow: 'none',
  outline: 'none',
  WebkitAppearance: 'none',
  appearance: 'none',
  WebkitTapHighlightColor: 'transparent',
  transition:
    'background-color 160ms ease, color 160ms ease, border-color 160ms ease, box-shadow 160ms ease, opacity 160ms ease',
};

const interactiveStateStyle = {
  background: interactiveIconButtonStateStyles.hoverBackground,
  borderColor: interactiveIconButtonStateStyles.hoverBorderColor,
  color: 'var(--text)',
  boxShadow: interactiveIconButtonStateStyles.hoverBoxShadow || 'none',
};

const pressedStateStyle = {
  background: interactiveIconButtonStateStyles.pressedBackground,
  borderColor: interactiveIconButtonStateStyles.pressedBorderColor,
  color: 'var(--text)',
  boxShadow: interactiveIconButtonStateStyles.pressedBoxShadow || 'none',
};

const disabledButtonStyle = {
  opacity: 0.48,
  cursor: 'not-allowed',
  boxShadow: 'none',
};

// FILE: /src/components/ui/IconButton.jsx
