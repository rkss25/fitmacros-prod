import styles from './CountPill.module.css';

export default function CountPill({
  children,
  variant = 'section',
  className = '',
}) {
  if (children === null || children === undefined || children === '') {
    return null;
  }

  return (
    <span className={[styles.pill, className].filter(Boolean).join(' ')} data-variant={variant}>
      {children}
    </span>
  );
}
