import { appIcons } from './appIcons';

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
  size = 18,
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
        <appIcons.actions.favorite size={size} strokeWidth={strokeWidth} aria-hidden="true" />
      </span>
    );
  }

  return (
    <IconButton
      icon={appIcons.actions.favorite}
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
      surface="hover"
      highlight="none"
      className={rootClassName}
      style={{
        '--icon-button-size': '38px',
        '--icon-button-icon-size': `${size}px`,
        '--icon-button-color': active
          ? 'var(--favorite-toggle-color)'
          : 'var(--text-muted-ui)',
        '--icon-button-hover-color': active
          ? 'var(--favorite-toggle-color)'
          : 'var(--text-primary)',
        '--icon-button-hover-background':
          'color-mix(in srgb, var(--surface-elevated) 82%, var(--text) 12%)',
        '--icon-button-pressed-background':
          'color-mix(in srgb, var(--surface-elevated) 74%, var(--text) 18%)',
      }}
    />
  );
}
