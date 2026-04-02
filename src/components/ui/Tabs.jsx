import { typography } from '../../styles/typography';
import { subtleHighlightSurfaceStyle } from './sharedButtonStyles';

export function Tabs({ children, marginTop = 'var(--space-3)', style = {}, ariaLabel = '' }) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel || undefined}
      style={{
        ...tabsWrapStyle,
        marginTop,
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
      style={{
        ...tabButtonStyle,
        ...(compact ? compactTabButtonStyle : null),
        ...(active ? activeTabButtonStyle : inactiveTabButtonStyle),
        ...(disabled ? disabledTabButtonStyle : null),
        ...style,
      }}
    >
      {Icon ? <Icon size={compact ? 11 : 13} strokeWidth={2.1} aria-hidden="true" /> : null}
      {label ? <span style={labelStyle}>{label}</span> : null}
      {helper ? (
        <span
          style={{ ...helperStyle, ...(active ? activeHelperStyle : null) }}
        >
          {helper}
        </span>
      ) : null}
      {trailing ? <span style={trailingWrapStyle}>{trailing}</span> : null}
    </button>
  );
}

const tabsWrapStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 'var(--space-2)',
  flexWrap: 'wrap',
  width: 'fit-content',
  maxWidth: '100%',
};

const tabButtonStyle = {
  minHeight: 34,
  padding: '0 11px',
  borderRadius: 'var(--radius-md)',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 5,
  ...typography.tab,
  outline: 'none',
  boxShadow: 'none',
  transition:
    'background-color 180ms ease, color 180ms ease, border-color 180ms ease, opacity 180ms ease',
  minWidth: 0,
  maxWidth: '100%',
  flexShrink: 1,
  whiteSpace: 'nowrap',
  WebkitAppearance: 'none',
  appearance: 'none',
  WebkitTapHighlightColor: 'transparent',
  borderWidth: 1,
  borderStyle: 'solid',
  borderColor: 'transparent',
};

const compactTabButtonStyle = {
  minHeight: 30,
  padding: '0 9px',
  fontSize: 'var(--type-size-label)',
  gap: 4,
};

const inactiveTabButtonStyle = {
  background: 'transparent',
  borderWidth: 1,
  borderStyle: 'solid',
  borderColor: 'var(--divider)',
  color: 'var(--type-color-helper)',
  boxShadow: 'none',
};

const activeTabButtonStyle = {
  ...subtleHighlightSurfaceStyle,
  borderWidth: 1,
  borderStyle: 'solid',
  color: 'var(--type-color-tab)',
};

const disabledTabButtonStyle = {
  opacity: 0.55,
  cursor: 'not-allowed',
};

const labelStyle = {
  whiteSpace: 'nowrap',
  lineHeight: 'var(--line-height-tight)',
};

const helperStyle = {
  ...typography.tabHelper,
  whiteSpace: 'nowrap',
};

const activeHelperStyle = {
  color: 'var(--text-accent)',
};

const trailingWrapStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
};

// FILE: /src/components/ui/Tabs.jsx
