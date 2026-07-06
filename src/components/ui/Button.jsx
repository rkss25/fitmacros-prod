import useInteractiveSurfaceState from '../../lib/hooks/useInteractiveSurfaceState';
import useTapFeedback from '../../lib/hooks/useTapFeedback';

import styles from './Button.module.css';
import tapStyles from './tapFeedback.module.css';

const VARIANT_ALIASES = {
  ghost: 'plain',
  compactUtility: 'bordered',
  publicPrimary: 'primary',
  publicSecondary: 'secondary',
};

const VARIANT_CLASSES = {
  plain: styles.plain,
  secondary: styles.secondary,
  bordered: styles.bordered,
  primary: styles.primary,
  premium: styles.premium,
};

const SIZE_ALIASES = {
  compact: 'small',
  md: 'normal',
};

const SIZE_CLASSES = {
  small: styles.small,
  normal: '',
  medium: styles.medium,
  large: styles.large,
  toast: styles.toast,
};

const SHAPE_CLASSES = {
  rounded: '',
  pill: styles.pill,
};

function normalizeVariant(variant) {
  const resolvedAlias = VARIANT_ALIASES[variant] || variant;
  return VARIANT_CLASSES[resolvedAlias] ? resolvedAlias : 'primary';
}

function normalizeSize(size) {
  const resolvedAlias = SIZE_ALIASES[size] || size;
  return SIZE_CLASSES[resolvedAlias] !== undefined ? resolvedAlias : 'normal';
}

function normalizeShape(shape) {
  return SHAPE_CLASSES[shape] !== undefined ? shape : 'rounded';
}

function isPrimaryPointerPress(event) {
  return (event.button ?? 0) === 0;
}

function isKeyboardPress(event) {
  return event.key === 'Enter' || event.key === ' ';
}

export default function Button({
  children,
  onClick,
  onPointerDown,
  onKeyDown,
  type = 'button',
  disabled = false,
  fullWidth = false,
  variant = 'primary',
  size = 'normal',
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
  const resolvedVariant = normalizeVariant(variant);
  const resolvedSize = normalizeSize(compact ? 'small' : size);
  const resolvedShape = normalizeShape(shape);
  const { hovered, pressed, interactionHandlers } = useInteractiveSurfaceState({ disabled });
  const { tapFeedbackActive, triggerTapFeedback } = useTapFeedback({
    disabled: disabled || noPressEffect,
  });
  const showPressedState = !noPressEffect && pressed;

  const stateClassName = getStateClassName({
    disabled,
    hovered,
    pressed: showPressedState,
    variant: resolvedVariant,
    accentBorderOnInteraction,
  });
  const buttonClassName = [
    styles.button,
    tapStyles.tapFeedbackSurface,
    VARIANT_CLASSES[resolvedVariant] || styles.primary,
    SIZE_CLASSES[resolvedSize] || '',
    SHAPE_CLASSES[resolvedShape] || '',
    fullWidth ? styles.fullWidth : '',
    accentBorderOnInteraction ? styles.accentInteractiveBorder : '',
    stateClassName,
    disabled ? styles.disabled : '',
    className,
  ].filter(Boolean).join(' ');

  function handlePointerDown(event) {
    interactionHandlers.onPointerDown?.(event);

    if (!noPressEffect && !disabled && isPrimaryPointerPress(event)) {
      triggerTapFeedback();
    }

    onPointerDown?.(event);
  }

  function handleKeyDown(event) {
    interactionHandlers.onKeyDown?.(event);

    if (!noPressEffect && !disabled && !event.repeat && isKeyboardPress(event)) {
      triggerTapFeedback();
    }

    onKeyDown?.(event);
  }

  function handleClick(event) {
    if (disabled) {
      event.preventDefault();
      return;
    }

    onClick?.(event);
    event.currentTarget?.blur?.();
  }

  const sharedInteractionHandlers = {
    ...interactionHandlers,
    onPointerDown: handlePointerDown,
    onKeyDown: handleKeyDown,
  };

  if (href) {
    const resolvedRel = target === '_blank' && !rel ? 'noopener noreferrer' : rel;

    return (
      <a
        href={disabled ? undefined : href}
        onClick={handleClick}
        aria-disabled={disabled ? 'true' : undefined}
        tabIndex={disabled ? -1 : tabIndex}
        data-no-press={noPressEffect ? 'true' : 'false'}
        data-tap-feedback="true"
        data-tap-feedback-active={tapFeedbackActive ? 'true' : 'false'}
        data-pressed={showPressedState ? 'true' : 'false'}
        data-button-size={resolvedSize}
        data-button-shape={resolvedShape}
        data-button-variant={resolvedVariant}
        {...sharedInteractionHandlers}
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
      data-tap-feedback="true"
      data-tap-feedback-active={tapFeedbackActive ? 'true' : 'false'}
      data-pressed={showPressedState ? 'true' : 'false'}
      data-button-size={resolvedSize}
      data-button-shape={resolvedShape}
      data-button-variant={resolvedVariant}
      {...sharedInteractionHandlers}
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

  if (variant === 'plain') {
    if (pressed) return styles.plainPressed;
    if (hovered) return styles.plainHovered;
  }

  if (variant === 'secondary') {
    if (pressed) return styles.secondaryPressed;
    if (hovered) return styles.secondaryHovered;
  }

  if (variant === 'bordered') {
    if (accentBorderOnInteraction) {
      if (pressed) return styles.accentInteractivePressed;
      if (hovered) return styles.accentInteractiveHovered;
    }

    if (pressed) return styles.borderedPressed;
    if (hovered) return styles.borderedHovered;
  }

  if (variant === 'primary') {
    if (pressed) return styles.primaryPressed;
    if (hovered) return styles.primaryHovered;
  }

  if (variant === 'premium') {
    if (pressed) return styles.premiumPressed;
    if (hovered) return styles.premiumHovered;
  }

  return '';
}
