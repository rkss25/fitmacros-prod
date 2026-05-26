import styles from './SummaryStatCard.module.css';

export default function SummaryStatCard({ icon: Icon, label, value, className = '' }) {
  return (
    <div className={[styles.card, className].filter(Boolean).join(' ')}>
      <div className={styles.labelRow}>
        {Icon ? (
          <span className={styles.icon} aria-hidden="true">
            <Icon size={11} strokeWidth={2.1} />
          </span>
        ) : null}
        <span className={styles.label}>{label}</span>
      </div>
      <div className={styles.value}>{value}</div>
    </div>
  );
}
