import useInteractiveSurfaceState from '../../lib/hooks/useInteractiveSurfaceState';

import styles from './Button.module.css';

const VARIANT_CLASSES = {
  primary: styles.primary,
  premium: styles.premium,
  secondary: styles.secondary,
  ghost: styles.ghost,
  compactUtility: styles.compactUtility,
  accentOutline: styles.accentOutline,
};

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
  className = '',
  ...restProps
}) {
  const { hovered, pressed, interactionHandlers } = useInteractiveSurfaceState({ disabled });

  const stateClassName = getStateClassName({ disabled, hovered, pressed, variant });
  const buttonClassName = [
    styles.button,
    VARIANT_CLASSES[variant] || styles.primary,
    fullWidth ? styles.fullWidth : '',
    compact ? styles.compact : '',
    stateClassName,
    disabled ? styles.disabled : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      data-no-press={noPressEffect ? 'true' : 'false'}
      {...interactionHandlers}
      {...restProps}
      title={title}
      className={buttonClassName}
      style={style}
    >
      {children}
    </button>
  );
}

function getStateClassName({ disabled, hovered, pressed, variant }) {
  if (disabled) {
    return '';
  }

  if (variant === 'secondary') {
    if (pressed) return styles.secondaryPressed;
    if (hovered) return styles.secondaryHovered;
  }

  if (variant === 'accentOutline') {
    if (pressed) return styles.accentOutlinePressed;
    if (hovered) return styles.accentOutlineHovered;
  }

  if (variant === 'compactUtility') {
    if (pressed) return styles.compactUtilityPressed;
    if (hovered) return styles.compactUtilityHovered;
  }

  return '';
}
