export default function PublicButton({ children, href = '', onClick = null, variant = 'primary', size = 'md', fullWidth = false, style = {} }) {
  const sizeStyles = size === 'sm'
    ? { minWidth: 0, minHeight: 40, padding: '9px 14px', fontSize: 13 }
    : { minWidth: fullWidth ? 0 : 160, minHeight: 44, padding: '11px 18px', fontSize: 14 };

  const base = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    width: fullWidth ? '100%' : 'auto',
    borderRadius: 10,
    border: variant === 'primary' ? '1px solid transparent' : '1px solid var(--border-strong)',
    background: variant === 'primary' ? 'var(--button-bg)' : 'transparent',
    color: variant === 'primary' ? 'var(--button-text)' : 'var(--text)',
    fontWeight: 600,
    fontFamily: 'inherit',
    cursor: 'pointer',
    textDecoration: 'none',
    boxSizing: 'border-box',
    whiteSpace: 'nowrap',
    ...sizeStyles,
  };

  if (href) {
    return <a href={href} onClick={onClick} style={{ ...base, ...style }}>{children}</a>;
  }

  return <button type="button" onClick={onClick} style={{ ...base, ...style }}>{children}</button>;
}
