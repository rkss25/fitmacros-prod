import useInteractiveSurfaceState from '../../lib/hooks/useInteractiveSurfaceState';
import { compactActionIconConfig } from './sharedButtonStyles';
import styles from './IconButton.module.css';

const DEFAULT_ICON_SIZE = `${compactActionIconConfig.iconSize}px`;
const VALID_SURFACES = new Set(['none', 'hover', 'always']);
const VALID_HIGHLIGHTS = new Set(['none', 'hover', 'active', 'always']);
const VALID_HIGHLIGHT_SURFACES = new Set(['none', 'accent', 'danger']);

function toCssLength(value) {
  if (typeof value === 'number') {
    return `${value}px`;
  }

  return value || DEFAULT_ICON_SIZE;
}

function normalizeSurface(surface) {
  return VALID_SURFACES.has(surface) ? surface : 'hover';
}

function normalizeHighlight(highlight) {
  return VALID_HIGHLIGHTS.has(highlight) ? highlight : 'none';
}

function normalizeHighlightSurface(highlightSurface) {
  return VALID_HIGHLIGHT_SURFACES.has(highlightSurface) ? highlightSurface : 'none';
}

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
  surface = 'hover',
  highlight = 'none',
  highlighted = false,
  highlightSurface = 'none',
  allowDisabledHighlight = false,
  preserveDisabledVisual = false,
  style = {},
  className = '',
  ...buttonProps
}) {
  const { hovered, focused, pressed, interactionHandlers } =
    useInteractiveSurfaceState({ disabled, preventPointerFocus });

  const resolvedIconSize = allowCustomSize
    ? toCssLength(size)
    : `var(--icon-button-icon-size, ${DEFAULT_ICON_SIZE})`;
  const showInteractiveState = !disabled && (hovered || focused);
  const showPressedState = !disabled && pressed;
  const resolvedSurface = normalizeSurface(surface);
  const resolvedHighlight = normalizeHighlight(highlight);
  const resolvedHighlightSurface = normalizeHighlightSurface(highlightSurface);
  const canShowHighlight = !disabled || allowDisabledHighlight;
  const showHighlight = canShowHighlight && (
    resolvedHighlight === 'always' ||
    (resolvedHighlight === 'hover' && showInteractiveState) ||
    (resolvedHighlight === 'active' && Boolean(highlighted || active))
  );
  const styleVars = {
    ...(allowCustomSize ? { '--icon-button-resolved-icon-size': resolvedIconSize } : null),
    ...style,
  };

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
      aria-label={buttonProps['aria-label'] || title}
      aria-pressed={active ? 'true' : undefined}
      data-active={active ? 'true' : 'false'}
      data-allow-disabled-highlight={allowDisabledHighlight ? 'true' : 'false'}
      data-highlight={resolvedHighlight}
      data-highlight-surface={resolvedHighlightSurface}
      data-highlighted={showHighlight ? 'true' : 'false'}
      data-interactive={showInteractiveState ? 'true' : 'false'}
      data-no-press={noPressEffect ? 'true' : 'false'}
      data-preserve-disabled-visual={preserveDisabledVisual ? 'true' : 'false'}
      data-pressed={showPressedState ? 'true' : 'false'}
      data-surface={resolvedSurface}
      data-variant={variant}
      className={[styles.button, className].filter(Boolean).join(' ')}
      {...buttonProps}
      {...interactionHandlers}
      style={styleVars}
    >
      <span className={styles.centeringShell}>
        <span className={styles.iconWrap}>
          <Icon
            size={resolvedIconSize}
            width={resolvedIconSize}
            height={resolvedIconSize}
            strokeWidth={strokeWidth}
          />
        </span>
      </span>
    </button>
  );
}
