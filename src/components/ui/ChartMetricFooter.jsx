import styles from './ChartMetricFooter.module.css';

export default function ChartMetricFooter({
  items = [],
  surface = 'muted',
  className = '',
}) {
  const safeItems = Array.isArray(items) ? items.filter(Boolean) : [];

  if (!safeItems.length) {
    return null;
  }

  return (
    <div className={[styles.grid, className].filter(Boolean).join(' ')} data-surface={surface}>
      {safeItems.map((item) => (
        <ChartMetricFooterItem
          key={item.key || item.label}
          surface={surface}
          {...item}
        />
      ))}
    </div>
  );
}

function ChartMetricFooterItem({
  label,
  value,
  unit = '',
  dotColor = '',
  icon: Icon,
  iconColor = '',
  surface = 'muted',
}) {
  const hasUnit = Boolean(unit) && value !== '—';

  return (
    <div className={styles.item} data-surface={surface}>
      <div className={styles.labelRow}>
        {Icon ? (
          <span
            className={styles.iconWrap}
            style={iconColor ? { '--chart-metric-footer-icon-color': iconColor } : undefined}
            aria-hidden="true"
          >
            <Icon size={11} strokeWidth={2} />
          </span>
        ) : null}
        {dotColor ? (
          <span
            className={styles.legendDot}
            style={{ '--chart-metric-footer-dot-color': dotColor }}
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
