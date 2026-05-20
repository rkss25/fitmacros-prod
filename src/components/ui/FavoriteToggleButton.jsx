import { Star } from 'lucide-react';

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
    <button
      type="button"
      className={rootClassName}
      data-active={active ? 'true' : 'false'}
      title={resolvedTitle}
      aria-label={resolvedTitle}
      aria-pressed={active}
      disabled={disabled}
      data-no-press="true"
      onClick={(event) => {
        event.stopPropagation();
        onToggle(event);
        event.currentTarget.blur();
      }}
    >
      <Star size={size} strokeWidth={strokeWidth} aria-hidden="true" />
    </button>
  );
}
