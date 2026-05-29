import { useState } from 'react';

import LogSectionCard from './LogSectionCard';

import styles from './SummaryFieldSection.module.css';

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

export default function SummaryFieldSection({
  icon: Icon,
  title,
  description = '',
  fields = [],
  className = '',
  gridClassName = '',
  defaultExpanded = true,
  headerActions = [],
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <LogSectionCard
      icon={Icon}
      title={title}
      metaText={description}
      expanded={expanded}
      onToggle={() => setExpanded((current) => !current)}
      className={joinClassNames(styles.section, className)}
      bodyClassName={styles.body}
      headerActions={headerActions}
    >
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
    </LogSectionCard>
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
