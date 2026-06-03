import styles from './FitmacrosBrand.module.css';

export default function FitmacrosBrand({
  as: Component = 'span',
  className = '',
  markOnly = false,
  size = 'md',
  ...props
}) {
  const classNames = [
    styles.brand,
    styles[`brandSize${capitalizeSize(size)}`] || styles.brandSizeMd,
    markOnly ? styles.brandMarkOnly : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Component className={classNames} {...props}>
      <FitmacrosMark className={styles.mark} />
      {markOnly ? <span className={styles.srOnly}>fitmacros</span> : <span className={styles.wordmark}>fitmacros</span>}
    </Component>
  );
}

function FitmacrosMark({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 256 256" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="fitmacros-brand-gradient" x1="40" y1="0" x2="218" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#6BFF72" />
          <stop offset="0.5" stopColor="#00D1FF" />
          <stop offset="1" stopColor="#007AFF" />
        </linearGradient>
      </defs>
      <g fill="url(#fitmacros-brand-gradient)">
        <rect x="40" y="56" width="176" height="30" rx="15" />
        <rect x="40" y="113" width="150" height="30" rx="15" />
        <rect x="40" y="170" width="72" height="30" rx="15" />
      </g>
    </svg>
  );
}

function capitalizeSize(size) {
  const normalizedSize = String(size || 'md').trim().toLowerCase();
  return normalizedSize ? `${normalizedSize.charAt(0).toUpperCase()}${normalizedSize.slice(1)}` : 'Md';
}
