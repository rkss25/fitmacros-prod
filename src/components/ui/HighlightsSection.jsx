import LogSectionCard from './LogSectionCard';
import Card from './Card';

import styles from './HighlightsSection.module.css';

export default function HighlightsSection({
  icon,
  title = 'Highlights',
  metaText = '',
  items = [],
  className = '',
}) {
  return (
    <LogSectionCard
      icon={icon}
      title={title}
      metaText={metaText}
      expanded
      className={[styles.sectionCard, className].filter(Boolean).join(' ')}
      bodyClassName={styles.sectionBody}
    >
      <div className={styles.grid}>
        {items.map((item) => (
          <HighlightCard key={item.id || item.title} item={item} />
        ))}
      </div>
    </LogSectionCard>
  );
}

export function HighlightCard({ item }) {
  return (
    <Card variant="subtle" padding="12px" className={styles.card}>
      <div className={styles.topRow}>
        <span className={styles.label}>{item.title}</span>
        {item.status ? <span className={styles.badge}>{item.status}</span> : null}
      </div>
      <div className={styles.valueBlock}>
        <div className={styles.valueText}>{item.value}</div>
        {item.subtitle ? <div className={styles.secondaryText}>{item.subtitle}</div> : null}
      </div>
    </Card>
  );
}
