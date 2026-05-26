import LogSectionCard from './LogSectionCard';
import MiniStatCard from './MiniStatCard';
import OverviewCard from './OverviewCard';

import styles from './OverviewSection.module.css';

export default function OverviewSection({
  icon,
  title = 'Overview',
  metaText = '',
  statusText = '',
  items = [],
  expanded = true,
  onToggle,
  className = '',
  bodyClassName = '',
}) {
  return (
    <LogSectionCard
      icon={icon}
      title={title}
      statusText={statusText}
      metaText={metaText}
      expanded={expanded}
      onToggle={onToggle}
      className={[styles.sectionCard, className].filter(Boolean).join(' ')}
      bodyClassName={[styles.sectionBody, bodyClassName].filter(Boolean).join(' ')}
      emptyText=""
    >
      <OverviewCard label="" className={styles.card} minItemWidth={0}>
        {items.map((item) => (
          <MiniStatCard
            key={item.key || item.label}
            icon={item.icon}
            label={item.label}
            value={item.value}
            iconTone={item.iconTone}
            className={[styles.statCard, item.className].filter(Boolean).join(' ')}
          />
        ))}
      </OverviewCard>
    </LogSectionCard>
  );
}
