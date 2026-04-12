import useInteractiveSurfaceState from '../../lib/hooks/useInteractiveSurfaceState';
import {
  compactActionIconConfig,
  interactiveIconButtonStateStyles,
} from './sharedButtonStyles';

const BUTTON_VARIANTS = {
  subtle: {
    width: compactActionIconConfig.buttonSize,
    height: compactActionIconConfig.buttonSize,
    minWidth: compactActionIconConfig.buttonSize,
    minHeight: compactActionIconConfig.buttonSize,
    borderRadius: compactActionIconConfig.borderRadius,
    borderColor: 'color-mix(in srgb, var(--divider) 94%, transparent)',
    background: 'color-mix(in srgb, var(--surface-elevated) 92%, transparent)',
    boxShadow: 'var(--shadow-sm)',
  },
  plain: {
    width: compactActionIconConfig.buttonSize,
    height: compactActionIconConfig.buttonSize,
    minWidth: compactActionIconConfig.buttonSize,
    minHeight: compactActionIconConfig.buttonSize,
    borderRadius: compactActionIconConfig.borderRadius,
    borderColor: 'color-mix(in srgb, var(--divider) 94%, transparent)',
    background: 'color-mix(in srgb, var(--surface-elevated) 92%, transparent)',
    boxShadow: 'var(--shadow-sm)',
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
  const { hovered, focused, pressed, interactionHandlers } =
    useInteractiveSurfaceState({ disabled, preventPointerFocus });

  const variantStyle = BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.subtle;
  const resolvedSize = allowCustomSize ? size : compactActionIconConfig.iconSize;
  const showInteractiveState = !disabled && (hovered || focused || active);
  const showPressedState = !disabled && pressed;

  function handleClick(event) {
    onClick?.(event);
    event.currentTarget.blur();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      title={title}
      aria-label={title}
      aria-pressed={active ? 'true' : undefined}
      data-no-press={noPressEffect ? 'true' : 'false'}
      {...interactionHandlers}
      style={{
        ...baseButtonStyle,
        ...variantStyle,
        ...(showInteractiveState ? interactiveStateStyle : null),
        ...(showPressedState ? pressedStateStyle : null),
        ...(disabled ? disabledButtonStyle : null),
        ...style,
      }}
    >
      <span style={centeringShellStyle}>
        <span
          style={{
            ...iconWrapStyle,
            width: resolvedSize,
            height: resolvedSize,
            minWidth: resolvedSize,
            minHeight: resolvedSize,
          }}
        >
          <Icon
            size={resolvedSize}
            width={resolvedSize}
            height={resolvedSize}
            strokeWidth={strokeWidth}
          />
        </span>
      </span>
    </button>
  );
}

const centeringShellStyle = {
  width: '100%',
  height: '100%',
  display: 'grid',
  placeItems: 'center',
  alignItems: 'center',
  justifyItems: 'center',
  pointerEvents: 'none',
};

const iconWrapStyle = {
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
};
