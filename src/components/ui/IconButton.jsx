import useInteractiveSurfaceState from '../../lib/hooks/useInteractiveSurfaceState';
import useTapFeedback from '../../lib/hooks/useTapFeedback';
import { compactActionIconConfig } from './sharedButtonStyles';
import styles from './IconButton.module.css';
import tapStyles from './tapFeedback.module.css';

const DEFAULT_ICON_SIZE = `${compactActionIconConfig.iconSize}px`;
const VALID_VARIANTS = new Set(['plain', 'secondary', 'bordered', 'primary']);
const LEGACY_VARIANT_ALIASES = {
  subtle: 'plain',
  round: 'bordered',
  button: 'bordered',
};
const VALID_SURFACES = new Set(['none', 'hover', 'always']);
const VALID_HIGHLIGHTS = new Set(['none', 'hover', 'active', 'always']);
const VALID_HIGHLIGHT_SURFACES = new Set(['none', 'accent', 'danger']);

function toCssLength(value) {
  if (typeof value === 'number') {
    return `${value}px`;
  }

  return value || DEFAULT_ICON_SIZE;
}

function normalizeVariant(variant) {
  const resolvedAlias = LEGACY_VARIANT_ALIASES[variant] || variant;
  return VALID_VARIANTS.has(resolvedAlias) ? resolvedAlias : 'plain';
}

function normalizeSurface(surface, variant) {
  if (VALID_SURFACES.has(surface)) {
    return surface;
  }

  return variant === 'plain' ? 'hover' : 'always';
}

function normalizeHighlight(highlight) {
  return VALID_HIGHLIGHTS.has(highlight) ? highlight : 'none';
}

function normalizeHighlightSurface(highlightSurface) {
  return VALID_HIGHLIGHT_SURFACES.has(highlightSurface) ? highlightSurface : 'none';
}

function isPrimaryPointerPress(event) {
  return (event.button ?? 0) === 0;
}

function isKeyboardPress(event) {
  return event.key === 'Enter' || event.key === ' ';
}

export default function IconButton({
  icon: Icon,
  activeIcon: ActiveIcon,
  onClick,
  onPointerDown,
  onKeyDown,
  disabled = false,
  title,
  active = false,
  size = compactActionIconConfig.iconSize,
  strokeWidth = compactActionIconConfig.strokeWidth,
  noPressEffect = false,
  variant = 'plain',
  preventPointerFocus = false,
  allowCustomSize = false,
  surface,
  highlight = 'none',
  highlighted = false,
  highlightSurface = 'none',
  allowDisabledHighlight = false,
  preserveDisabledVisual = false,
  style = {},
  className = '',
  feedbackKey = '',
  ...buttonProps
}) {
  const { hovered, focused, pressed, interactionHandlers } =
    useInteractiveSurfaceState({ disabled, preventPointerFocus });
  const { tapFeedbackActive, triggerTapFeedback } = useTapFeedback({
    disabled: disabled || noPressEffect,
  });
  void feedbackKey;

  const resolvedVariant = normalizeVariant(variant);
  const resolvedIconSize = allowCustomSize
    ? toCssLength(size)
    : `var(--icon-button-icon-size, ${DEFAULT_ICON_SIZE})`;
  const showInteractiveState = !disabled && (hovered || focused);
  const showPressedState = !disabled && !noPressEffect && pressed;
  const resolvedSurface = normalizeSurface(surface, resolvedVariant);
  const resolvedHighlight = normalizeHighlight(highlight);
  const resolvedHighlightSurface = normalizeHighlightSurface(highlightSurface);
  const canShowHighlight = !disabled || allowDisabledHighlight;
  const showHighlight = canShowHighlight && (
    resolvedHighlight === 'always' ||
    (resolvedHighlight === 'hover' && showInteractiveState) ||
    (resolvedHighlight === 'active' && Boolean(highlighted || active))
  );
  const hasActiveIcon = Boolean(ActiveIcon);
  const styleVars = {
    ...(allowCustomSize ? { '--icon-button-resolved-icon-size': resolvedIconSize } : null),
    ...style,
  };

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
    onClick?.(event);
    event.currentTarget?.blur?.();
  }

  const sharedInteractionHandlers = {
    ...interactionHandlers,
    onPointerDown: handlePointerDown,
    onKeyDown: handleKeyDown,
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      title={title}
      aria-label={buttonProps['aria-label'] || title}
      aria-pressed={active ? 'true' : undefined}
      data-active={active ? 'true' : 'false'}
      data-active-icon={hasActiveIcon ? 'true' : 'false'}
      data-allow-disabled-highlight={allowDisabledHighlight ? 'true' : 'false'}
      data-highlight={resolvedHighlight}
      data-highlight-surface={resolvedHighlightSurface}
      data-highlighted={showHighlight ? 'true' : 'false'}
      data-interactive={showInteractiveState ? 'true' : 'false'}
      data-no-press={noPressEffect ? 'true' : 'false'}
      data-tap-feedback="true"
      data-tap-feedback-active={tapFeedbackActive ? 'true' : 'false'}
      data-preserve-disabled-visual={preserveDisabledVisual ? 'true' : 'false'}
      data-pressed={showPressedState ? 'true' : 'false'}
      data-surface={resolvedSurface}
      data-variant={resolvedVariant}
      className={[styles.button, tapStyles.tapFeedbackSurface, className].filter(Boolean).join(' ')}
      {...buttonProps}
      {...sharedInteractionHandlers}
      style={styleVars}
    >
      <span className={styles.centeringShell}>
        <span className={styles.iconStack}>
          <span className={[styles.iconWrap, hasActiveIcon ? styles.baseIconWrap : ''].filter(Boolean).join(' ')}>
            <Icon
              size={resolvedIconSize}
              width={resolvedIconSize}
              height={resolvedIconSize}
              strokeWidth={strokeWidth}
            />
          </span>
          {hasActiveIcon ? (
            <span className={[styles.iconWrap, styles.activeIconWrap].join(' ')} aria-hidden="true">
              <ActiveIcon
                size={resolvedIconSize}
                width={resolvedIconSize}
                height={resolvedIconSize}
                strokeWidth={strokeWidth}
              />
            </span>
          ) : null}
        </span>
      </span>
    </button>
  );
}
