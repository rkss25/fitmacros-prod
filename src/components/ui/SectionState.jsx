import Card from './Card';
import EmptyState from './EmptyState';
import { SkeletonSection } from './Skeleton';

import styles from './SectionState.module.css';

export function SectionLoadingState({ rows = 3 }) {
  return <SkeletonSection rows={rows} className={styles.loadingSkeleton} />;
}

export function SectionEmptyState({ title, description }) {
  return (
    <Card variant="dashed" padding="var(--space-4)" className={styles.wrap}>
      <EmptyState title={title} description={description} compact />
    </Card>
  );
}
