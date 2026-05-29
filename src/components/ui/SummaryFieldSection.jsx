import styles from './SummaryFieldSection.module.css';

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

export default function SummaryFieldSection({
  icon: Icon,
  title,
  fields = [],
  className = '',
  gridClassName = '',
}) {
  return (
    <section className={joinClassNames(styles.section, className)}>
      <div className={styles.header}>
        {Icon ? (
          <span className={styles.icon} aria-hidden="true">
            <Icon size={22} strokeWidth={2.45} />
          </span>
        ) : null}
        <h2 className={styles.title}>{title}</h2>
      </div>

      <div className={joinClassNames(styles.grid, gridClassName)}>
        {fields.map((field) => (
          <SummaryFieldCard
            key={field.key || field.label}
            label={field.label}
            value={field.value}
            muted={field.muted}
          />
        ))}
      </div>
    </section>
  );
}

export function SummaryFieldCard({ label, value, muted = false, className = '' }) {
  return (
    <div className={joinClassNames(styles.fieldCard, muted ? styles.muted : '', className)}>
      <span className={styles.fieldLabel}>{label}</span>
      <strong className={styles.fieldValue}>{value || '—'}</strong>
    </div>
  );
}
