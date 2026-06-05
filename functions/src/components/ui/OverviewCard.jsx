import Card from './Card';

import styles from './OverviewCard.module.css';

export default function OverviewCard({
  label = 'OVERVIEW',
  children,
  style = {},
  contentStyle = {},
  className = '',
  minItemWidth = 140,
}) {
  return (
    <Card
      variant="subtle"
      padding="12px"
      className={[styles.card, className].filter(Boolean).join(' ')}
      style={style}
    >
      {label ? <div className={styles.label}>{label}</div> : null}
      <div
        className={styles.content}
        style={{
          '--overview-card-min-item-width': `${minItemWidth}px`,
          ...contentStyle,
        }}
      >
        {children}
      </div>
    </Card>
  );
}
