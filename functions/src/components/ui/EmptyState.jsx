import Card from './Card';

import styles from './EmptyState.module.css';

export default function EmptyState({
  title,
  description = '',
  compact = false,
  action = null,
  align = 'center',
}) {
  return (
    <Card
      variant="soft"
      padding={compact ? '12px' : '16px 14px'}
      className={[
        styles.wrap,
        align === 'left' ? styles.left : '',
      ].filter(Boolean).join(' ')}
    >
      <div className={styles.title}>{title}</div>
      {description ? <div className={styles.description}>{description}</div> : null}
      {action ? <div className={styles.actionWrap}>{action}</div> : null}
    </Card>
  );
}
