import Card from './Card';

import styles from './ChartMetricCard.module.css';

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

export default function ChartMetricCard({
  icon: Icon,
  title,
  toneLabel = '',
  toneStyle = {},
  expandedChart = false,
  children,
  className = '',
}) {
  return (
    <Card
      variant="hero"
      className={joinClassNames(styles.card, expandedChart ? styles.expandedChart : '', className)}
    >
      <div className={styles.headerRow}>
        <div className={styles.titleRow}>
          {Icon ? (
            <span className={styles.titleIcon} aria-hidden="true">
              <Icon />
            </span>
          ) : null}
          <div className={styles.title}>{title}</div>
        </div>
        {toneLabel ? (
          <div className={styles.tonePill} style={toneStyle}>
            {toneLabel}
          </div>
        ) : null}
      </div>

      {children}
    </Card>
  );
}
