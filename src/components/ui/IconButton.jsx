import { useMemo, useState } from 'react';
import {
  compactActionIconConfig,
  interactiveIconButtonStateStyles,
} from './sharedButtonStyles';

const BUTTON_VARIANTS = {
  subtle: {
    width: 28,
    height: 28,
    minWidth: 28,
    minHeight: 28,
    borderRadius: 999,
    borderColor: 'color-mix(in srgb, var(--divider) 94%, transparent)',
    background: 'color-mix(in srgb, var(--surface-elevated) 92%, transparent)',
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
  variant = 'subtle',
  preventPointerFocus = false,
  allowCustomSize = false,
  style = {},
}) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pressed, setPressed] = useState(false);
  const variantStyle = BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.subtle;
  const showHoverState = !disabled && (hovered || focused || active);
  const showPressedState = !disabled && pressed;
  const resolvedSize = allowCustomSize ? size : compactActionIconConfig.iconSize;
  const iconWrapStyle = useMemo(() => ({
    ...defaultIconWrapStyle,
    width: resolvedSize,
    height: resolvedSize,
    minWidth: resolvedSize,
    minHeight: resolvedSize,
  }), [resolvedSize]);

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
      <span style={iconWrapStyle}>
        <Icon
          size={resolvedSize}
          width={resolvedSize}
          height={resolvedSize}
          strokeWidth={strokeWidth}
        />
      </span>
    </button>
  );
}


const defaultIconWrapStyle = {
  display: 'grid',
  placeItems: 'center',
  alignSelf: 'center',
  justifySelf: 'center',
  lineHeight: 0,
  flexShrink: 0,
  pointerEvents: 'none',
};

const baseButtonStyle = {
  padding: 0,
  borderWidth: 1,
  borderStyle: 'solid',
  color: 'var(--text)',
  display: 'grid',
  placeItems: 'center',
  cursor: 'pointer',
  flexShrink: 0,
  boxShadow: 'var(--shadow-sm)',
  outline: 'none',
  WebkitAppearance: 'none',
  appearance: 'none',
  WebkitTapHighlightColor: 'transparent',
  transition:
    'background-color 160ms ease, color 160ms ease, border-color 160ms ease, box-shadow 160ms ease, opacity 160ms ease, transform 160ms ease',
};

const interactiveStateStyle = {
  background: interactiveIconButtonStateStyles.hoverBackground,
  borderColor: interactiveIconButtonStateStyles.hoverBorderColor,
  color: 'var(--text)',
  boxShadow: interactiveIconButtonStateStyles.hoverBoxShadow || 'var(--shadow-sm)',
};

const pressedStateStyle = {
  background: interactiveIconButtonStateStyles.pressedBackground,
  borderColor: interactiveIconButtonStateStyles.pressedBorderColor,
  color: 'var(--text)',
  boxShadow: interactiveIconButtonStateStyles.pressedBoxShadow || 'var(--shadow-sm)',
  transform: 'translateY(0.5px)',
};

const disabledButtonStyle = {
  opacity: 0.48,
  cursor: 'not-allowed',
  boxShadow: 'var(--shadow-sm)',
};
