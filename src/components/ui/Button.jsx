import useInteractiveSurfaceState from '../../lib/hooks/useInteractiveSurfaceState';

import styles from './Button.module.css';

const VARIANT_CLASSES = {
  primary: styles.primary,
  premium: styles.premium,
  secondary: styles.secondary,
  ghost: styles.ghost,
  compactUtility: styles.compactUtility,
  publicPrimary: styles.publicPrimary,
  publicSecondary: styles.publicSecondary,
};

const SIZE_CLASSES = {
  md: '',
  compact: styles.compact,
  large: styles.large,
  toast: styles.toast,
};

const SHAPE_CLASSES = {
  rounded: '',
  pill: styles.pill,
};

export default function Button({
  children,
  onClick,
  type = 'button',
  disabled = false,
  fullWidth = false,
  variant = 'primary',
  size = 'md',
  shape = 'rounded',
  noPressEffect = false,
  compact = false,
  accentBorderOnInteraction = false,
  style = {},
  title,
  className = '',
  href = '',
  target,
  rel,
  tabIndex,
  ...restProps
}) {
  const resolvedSize = compact ? 'compact' : size;
  const { hovered, pressed, interactionHandlers } = useInteractiveSurfaceState({ disabled });

  const stateClassName = getStateClassName({ disabled, hovered, pressed, variant, accentBorderOnInteraction });
  const buttonClassName = [
    styles.button,
    VARIANT_CLASSES[variant] || styles.primary,
    SIZE_CLASSES[resolvedSize] || '',
    SHAPE_CLASSES[shape] || '',
    fullWidth ? styles.fullWidth : '',
    accentBorderOnInteraction ? styles.accentInteractiveBorder : '',
    stateClassName,
    disabled ? styles.disabled : '',
    className,
  ].filter(Boolean).join(' ');

  function handleClick(event) {
    if (disabled) {
      event.preventDefault();
      return;
    }

    onClick?.(event);
    event.currentTarget?.blur?.();
  }

  if (href) {
    const resolvedRel = target === '_blank' && !rel ? 'noopener noreferrer' : rel;

    return (
      <a
        href={disabled ? undefined : href}
        onClick={handleClick}
        aria-disabled={disabled ? 'true' : undefined}
        tabIndex={disabled ? -1 : tabIndex}
        data-no-press={noPressEffect ? 'true' : 'false'}
        data-button-size={resolvedSize}
        data-button-shape={shape}
        {...interactionHandlers}
        {...restProps}
        title={title}
        target={target}
        rel={resolvedRel}
        className={buttonClassName}
        style={style}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type={type}
      onClick={handleClick}
      disabled={disabled}
      data-no-press={noPressEffect ? 'true' : 'false'}
      data-button-size={resolvedSize}
      data-button-shape={shape}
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

  if (variant === 'publicPrimary') {
    if (pressed) return styles.publicPrimaryPressed;
    if (hovered) return styles.publicPrimaryHovered;
  }

  if (variant === 'publicSecondary') {
    if (pressed) return styles.publicSecondaryPressed;
    if (hovered) return styles.publicSecondaryHovered;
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
