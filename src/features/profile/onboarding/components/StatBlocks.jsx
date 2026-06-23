import styles from './StatBlocks.module.css';

export function MetricOrb({ icon: Icon, iconColor, label, value, helper }) {
  return (
    <div className={styles.metricOrb} style={{ '--icon-color': iconColor || 'var(--color-brand-accent)' }}>
      <div className={styles.metricIconWrap}>
        {Icon ? <Icon className={styles.metricIcon} size={30} strokeWidth={2.2} aria-hidden="true" /> : null}
      </div>
      <div className={styles.metricLabel}>{label}</div>
      <div className={styles.metricValue}>{value}</div>
      {helper ? <div className={styles.metricHelper}>{helper}</div> : null}
    </div>
  );
}

export function MacroMiniStat({ icon: Icon, iconColor, label, value }) {
  return (
    <div className={styles.macroMiniStat} style={{ '--icon-color': iconColor || 'var(--color-brand-accent)' }}>
      {Icon ? <Icon className={styles.macroMiniIcon} size={30} strokeWidth={2.2} aria-hidden="true" /> : null}
      <div className={styles.reportLabel}>{label}</div>
      <div className={styles.reportValue}>{value}</div>
    </div>
  );
}
