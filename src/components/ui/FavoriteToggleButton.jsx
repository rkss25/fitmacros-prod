import { Star } from 'lucide-react';

import IconButton from './IconButton';
import styles from './FavoriteToggleButton.module.css';

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

export default function FavoriteToggleButton({
  active = false,
  onToggle,
  disabled = false,
  title = '',
  activeTitle = 'Unfavorite',
  inactiveTitle = 'Favorite',
  className = '',
  size = 16,
  strokeWidth = 2.05,
  variant = 'button',
}) {
  const isInteractive = typeof onToggle === 'function';
  const resolvedTitle = title || (active ? activeTitle : inactiveTitle);
  const rootClassName = joinClassNames(
    styles.root,
    isInteractive ? styles.button : styles.indicator,
    variant === 'indicator' ? styles.compactIndicator : '',
    className
  );

  if (!isInteractive) {
    return (
      <span
        className={rootClassName}
        data-active={active ? 'true' : 'false'}
        title={resolvedTitle}
        aria-label={resolvedTitle}
        role="img"
      >
        <Star size={size} strokeWidth={strokeWidth} aria-hidden="true" />
      </span>
    );
  }

  return (
    <IconButton
      icon={Star}
      onClick={(event) => {
        event.stopPropagation();
        onToggle(event);
      }}
      active={active}
      disabled={disabled}
      title={resolvedTitle}
      aria-pressed={active}
      size={size}
      strokeWidth={strokeWidth}
      surface="always"
      highlight={active ? 'active' : 'hover'}
      noPressEffect
      className={rootClassName}
      style={{
        '--icon-button-size': '30px',
        '--icon-button-icon-size': `${size}px`,
        '--icon-button-highlight-color': 'color-mix(in srgb, var(--favorite-toggle-color) 38%, transparent)',
        '--icon-button-active-color': 'var(--favorite-toggle-color)',
        '--icon-button-surface-background': 'color-mix(in srgb, var(--surface-elevated) 82%, var(--text) 12%)',
        '--icon-button-hover-background': 'color-mix(in srgb, var(--favorite-toggle-color) 12%, var(--surface-elevated))',
        '--icon-button-pressed-background': 'color-mix(in srgb, var(--favorite-toggle-color) 16%, var(--surface-elevated))',
      }}
    />
  );
}
