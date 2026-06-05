import styles from './ComposerSectionCard.module.css';

export default function ComposerSectionCard({
  icon: Icon,
  title,
  children,
  className = '',
  compact = false,
}) {
  return (
    <div className={[styles.card, compact ? styles.compact : '', className].filter(Boolean).join(' ')}>
      {title || Icon ? (
        <div className={styles.header}>
          <div className={styles.titleWrap}>
            {Icon ? <Icon size={15} strokeWidth={2.2} aria-hidden="true" /> : null}
            {title ? <span>{title}</span> : null}
          </div>
        </div>
      ) : null}
      {children}
    </div>
  );
}
