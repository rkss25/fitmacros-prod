import styles from './ChartMetricFooter.module.css';

export default function ChartMetricFooter({ items = [], className = '' }) {
  const safeItems = Array.isArray(items) ? items.filter(Boolean) : [];

  if (!safeItems.length) {
    return null;
  }

  return (
    <div className={[styles.grid, className].filter(Boolean).join(' ')}>
      {safeItems.map((item) => (
        <ChartMetricFooterItem
          key={item.key || item.label}
          label={item.label}
          value={item.value}
          unit={item.unit}
          dotColor={item.dotColor}
          icon={item.icon}
          iconColor={item.iconColor}
        />
      ))}
    </div>
  );
}

export function ChartMetricFooterItem({
  label,
  value,
  unit = '',
  dotColor = '',
  icon: Icon,
  iconColor = '',
}) {
  const hasUnit = Boolean(unit) && value !== '—';

  return (
    <div className={styles.item}>
      <div className={styles.labelRow}>
        {Icon ? (
          <span
            className={styles.iconWrap}
            style={iconColor ? { '--chart-footer-marker-color': iconColor } : undefined}
            aria-hidden="true"
          >
            <Icon size={11} strokeWidth={2} />
          </span>
        ) : dotColor ? (
          <span
            className={styles.dot}
            style={{ '--chart-footer-marker-color': dotColor }}
            aria-hidden="true"
          />
        ) : null}
        <span className={styles.label}>{label}</span>
      </div>
      <div className={styles.valueRow}>
        <span className={styles.value}>{value}</span>
        {hasUnit ? <span className={styles.unit}>{unit}</span> : null}
      </div>
    </div>
  );
}
