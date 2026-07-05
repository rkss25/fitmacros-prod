import styles from './SharedLoader.module.css';

function toCssLength(value, fallback = '') {
  if (typeof value === 'number') {
    return `${value}px`;
  }

  return value || fallback;
}

export default function SharedLoader({
  variant = 'icon',
  size,
  borderWidth,
  tone = 'accent',
  className = '',
  style = {},
  'aria-hidden': ariaHidden = true,
  label = 'Loading',
  role,
  ...props
}) {
  const resolvedVariant = ['login', 'icon', 'onboarding'].includes(variant) ? variant : 'icon';
  const resolvedTone = ['accent', 'current', 'onMedia'].includes(tone) ? tone : 'accent';
  const styleVars = {
    ...style,
  };

  if (size !== undefined) {
    styleVars['--shared-loader-size'] = toCssLength(size);
  }

  if (borderWidth !== undefined) {
    styleVars['--shared-loader-border-width'] = toCssLength(borderWidth, '2px');
  }

  const accessibilityProps = ariaHidden
    ? { 'aria-hidden': true }
    : { role: role || 'status', 'aria-label': label };

  return (
    <span
      {...props}
      {...accessibilityProps}
      data-loader-variant={resolvedVariant}
      data-loader-tone={resolvedTone}
      className={[styles.loader, className].filter(Boolean).join(' ')}
      style={styleVars}
    />
  );
}
