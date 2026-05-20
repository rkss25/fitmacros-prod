import styles from './MiniStatCard.module.css';

export default function MiniStatCard({
  icon: Icon,
  label,
  value,
  iconTone = 'default',
  className = '',
  style = {},
}) {
  return (
    <div className={`${styles.card}${className ? ` ${className}` : ''}`} style={style}>
      <div className={styles.labelRow}>
        {Icon ? (
          <span className={styles.iconWrap} data-tone={iconTone}>
            <Icon size={12} strokeWidth={2.45} />
          </span>
        ) : null}
        <span className={styles.label}>{label}</span>
      </div>

      <div className={styles.value}>{value}</div>
    </div>
  );
}
