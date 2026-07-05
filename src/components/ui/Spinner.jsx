import SharedLoader from './SharedLoader';

export default function Spinner({
  size = 14,
  borderWidth = 2,
  tone = 'default',
  className = '',
  style = {},
  'aria-hidden': ariaHidden = true,
  ...props
}) {
  const resolvedTone = tone === 'onMedia' ? 'onMedia' : 'current';

  return (
    <SharedLoader
      {...props}
      aria-hidden={ariaHidden}
      variant="icon"
      tone={resolvedTone}
      size={size}
      borderWidth={borderWidth}
      style={style}
      className={className}
    />
  );
}
