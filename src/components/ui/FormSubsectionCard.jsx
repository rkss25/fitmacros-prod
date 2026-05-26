import styles from './FormSubsectionCard.module.css';

export default function FormSubsectionCard({
  title,
  description = '',
  children,
  style = {},
  className = '',
}) {
  return (
    <div className={[styles.card, className].filter(Boolean).join(' ')} style={style}>
      <div className={styles.header}>
        <div className={styles.title}>{title}</div>
        {description ? <div className={styles.description}>{description}</div> : null}
      </div>
      <div className={styles.body}>{children}</div>
    </div>
  );
}
