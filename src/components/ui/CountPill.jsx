import styles from './CountPill.module.css';

export default function CountPill({ children, className = '', ariaLabel = '' }) {
  if (children === null || children === undefined || children === '') {
    return null;
  }

  return (
    <span
      className={[styles.pill, className].filter(Boolean).join(' ')}
      aria-label={ariaLabel || undefined}
    >
      {children}
    </span>
  );
}
