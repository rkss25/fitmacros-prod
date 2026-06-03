import Card from './Card';
import EmptyState from './EmptyState';

import styles from './SectionState.module.css';

export function SectionLoadingState({ label = 'Loading...' }) {
  return (
    <Card variant="dashed" padding="var(--space-4)" className={styles.wrap}>
      <div className={styles.text}>{label}</div>
    </Card>
  );
}

export function SectionEmptyState({ title, description }) {
  return (
    <Card variant="dashed" padding="var(--space-4)" className={styles.wrap}>
      <EmptyState title={title} description={description} compact />
    </Card>
  );
}
