import styles from './Tabs.module.css';

export function Tabs({ children, marginTop = 'var(--space-3)', style = {}, ariaLabel = '', className = '' }) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel || undefined}
      className={`${styles.tabsWrap}${className ? ` ${className}` : ''}`}
      style={{
        '--tabs-margin-top': marginTop,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function TabButton({
  label,
  active = false,
  disabled = false,
  onClick,
  helper,
  icon: Icon = null,
  trailing = null,
  title,
  ariaLabel,
  compact = false,
  preventPointerFocus = false,
  style = {},
  className = '',
  panelId,
  id,
}) {
  function handlePointerDown(event) {
    if (!preventPointerFocus) {
      return;
    }

    event.preventDefault();
  }

  function handleClick(event) {
    onClick?.(event);
    event.currentTarget.blur();
  }

  const tabClassName = [
    styles.tabButton,
    compact ? styles.compact : '',
    active ? styles.active : styles.inactive,
    disabled ? styles.disabled : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      aria-controls={panelId || undefined}
      id={id || undefined}
      tabIndex={active ? 0 : -1}
      data-no-press="true"
      disabled={disabled}
      onMouseDown={handlePointerDown}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      title={title}
      aria-label={ariaLabel}
      className={tabClassName}
      style={style}
    >
      {Icon ? <Icon size={compact ? 11 : 13} strokeWidth={2.1} aria-hidden="true" /> : null}
      {label ? <span className={styles.label}>{label}</span> : null}
      {helper ? (
        <span
          className={`${styles.helper}${active ? ` ${styles.activeHelper}` : ''}`}
        >
          {helper}
        </span>
      ) : null}
      {trailing ? <span className={styles.trailingWrap}>{trailing}</span> : null}
    </button>
  );
}
