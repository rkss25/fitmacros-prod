import styles from './Spinner.module.css';

function toCssLength(value, fallback = '14px') {
  if (typeof value === 'number') {
    return `${value}px`;
  }

  return value || fallback;
}

export default function Spinner({
  size = 14,
  borderWidth = 2,
  tone = 'default',
  className = '',
  style = {},
  'aria-hidden': ariaHidden = true,
  ...props
}) {
  const resolvedTone = tone === 'onMedia' ? 'onMedia' : 'default';
  const styleVars = {
    '--spinner-size': toCssLength(size),
    '--spinner-border-width': toCssLength(borderWidth, '2px'),
    ...style,
  };

  return (
    <span
      {...props}
      aria-hidden={ariaHidden}
      data-spinner-tone={resolvedTone}
      className={[styles.spinner, className].filter(Boolean).join(' ')}
      style={styleVars}
    />
  );
}
