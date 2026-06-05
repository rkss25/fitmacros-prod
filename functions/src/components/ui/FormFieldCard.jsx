import styles from './FormFieldCard.module.css';

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

export function FormFieldCardGrid({ children, className = '' }) {
  return <div className={joinClassNames(styles.grid, className)}>{children}</div>;
}

export default function FormFieldCard({ label, helper = null, children, className = '' }) {
  return (
    <div className={joinClassNames(styles.card, className)}>
      <div className={styles.labelRow}>{label}</div>
      <div className={styles.body}>{children}</div>
      {helper ? <div className={styles.helper}>{helper}</div> : null}
    </div>
  );
}
