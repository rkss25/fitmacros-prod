import styles from './AnalyticsSectionFrame.module.css';

export default function AnalyticsSectionFrame({ label, action = null, children }) {
  return (
    <section className={styles.section}>
      <div className={styles.headerRow}>
        <div className={styles.label}>{label}</div>
        {action}
      </div>
      {children}
    </section>
  );
}
