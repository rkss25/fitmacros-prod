export default function PublicButton({
  children,
  href = '',
  onClick = null,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
}) {
  const className = [
    'fm-public-button',
    variant === 'secondary' ? 'fm-public-button--secondary' : 'fm-public-button--primary',
    size === 'sm' ? 'fm-public-button--sm' : 'fm-public-button--md',
    fullWidth ? 'fm-public-button--full' : '',
    disabled ? 'fm-public-button--disabled' : '',
  ].filter(Boolean).join(' ');

  if (href) {
    return (
      <a
        href={href}
        onClick={disabled ? undefined : onClick}
        aria-disabled={disabled}
        className={className}
      >
        {children}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} disabled={disabled} className={className}>
      {children}
    </button>
  );
}
