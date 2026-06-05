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
    <svg className={className} viewBox="28 48 200 160" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="fitmacros-brand-gradient" x1="36" y1="48" x2="218" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#6BFF72" />
          <stop offset="0.5" stopColor="#00D1FF" />
          <stop offset="1" stopColor="#007AFF" />
        </linearGradient>
      </defs>
      <g fill="url(#fitmacros-brand-gradient)">
        <rect x="36" y="54" width="184" height="34" rx="17" />
        <rect x="36" y="111" width="158" height="34" rx="17" />
        <rect x="36" y="168" width="82" height="34" rx="17" />
      </g>
    </svg>
  );
}

function capitalizeSize(size) {
  const normalizedSize = String(size || 'md').trim().toLowerCase();
  return normalizedSize ? `${normalizedSize.charAt(0).toUpperCase()}${normalizedSize.slice(1)}` : 'Md';
}
