import { useState } from 'react';

import LogSectionCard from './LogSectionCard';
import Card from './Card';
import IconButton from './IconButton';
import AnalysisStateChip from './AnalysisStateChip';
import { appIcons } from './appIcons';

import styles from './HighlightsSection.module.css';

export default function HighlightsSection({
  icon,
  title = 'Highlights',
  metaText = '',
  items = [],
  className = '',
  defaultExpanded = true,
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const ToggleIcon = expanded ? appIcons.controls.collapse : appIcons.controls.expand;

  return (
    <LogSectionCard
      icon={icon}
      title={title}
      metaText={metaText}
      expanded={expanded}
      className={[styles.sectionCard, className].filter(Boolean).join(' ')}
      bodyClassName={styles.sectionBody}
      headerExtras={(
        <IconButton
          icon={ToggleIcon}
          onClick={() => setExpanded((current) => !current)}
          title={expanded ? `Collapse ${title}` : `Expand ${title}`}
          aria-label={expanded ? `Collapse ${title}` : `Expand ${title}`}
          aria-expanded={expanded}
          size={18}
          strokeWidth={2.25}
          noPressEffect
          variant="plain"
          className={styles.toggleButton}
        />
      )}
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
        {item.status ? (
          <AnalysisStateChip
            label={item.status}
            statusLabel={item.status}
            tone={item.tone || item.statusTone || 'neutral'}
            insightId={item.id || item.title}
            borderless
            className={styles.badge}
          />
        ) : null}
      </div>
      <div className={styles.valueBlock}>
        <div className={styles.valueText}>{item.value}</div>
        {item.subtitle ? <div className={styles.secondaryText}>{item.subtitle}</div> : null}
      </div>
    </Card>
  );
}
