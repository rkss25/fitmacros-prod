import useInteractiveSurfaceState from '../../lib/hooks/useInteractiveSurfaceState';

import styles from './Button.module.css';

const VARIANT_CLASSES = {
  primary: styles.primary,
  premium: styles.premium,
  secondary: styles.secondary,
  ghost: styles.ghost,
  compactUtility: styles.compactUtility,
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
  accentBorderOnInteraction = false,
  style = {},
  title,
  className = '',
  ...restProps
}) {
  const { hovered, pressed, interactionHandlers } = useInteractiveSurfaceState({ disabled });

  const stateClassName = getStateClassName({ disabled, hovered, pressed, variant, accentBorderOnInteraction });
  const buttonClassName = [
    styles.button,
    VARIANT_CLASSES[variant] || styles.primary,
    fullWidth ? styles.fullWidth : '',
    compact ? styles.compact : '',
    accentBorderOnInteraction ? styles.accentInteractiveBorder : '',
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

function getStateClassName({ disabled, hovered, pressed, variant, accentBorderOnInteraction }) {
  if (disabled) {
    return '';
  }

  if (variant === 'secondary') {
    if (accentBorderOnInteraction) {
      if (pressed) return styles.accentInteractivePressed;
      if (hovered) return styles.accentInteractiveHovered;
    }

    if (pressed) return styles.secondaryPressed;
    if (hovered) return styles.secondaryHovered;
  }

  if (variant === 'premium') {
    if (pressed) return styles.premiumPressed;
    if (hovered) return styles.premiumHovered;
  }


  if (variant === 'compactUtility') {
    if (pressed) return styles.compactUtilityPressed;
    if (hovered) return styles.compactUtilityHovered;
  }

  return '';
}
