import styles from './SectionHeaderBlock.module.css';

export default function SectionHeaderBlock({
  eyebrow,
  title,
  description,
  action = null,
  trailing = null,
  metaAlign = 'end',
}) {
  const meta = action ?? trailing ?? null;

  return (
    <div className={styles.headerRow}>
      <div className={styles.copyLayout}>
        {eyebrow ? <div className={styles.eyebrow}>{eyebrow}</div> : null}
        {title ? <div className={styles.title}>{title}</div> : null}
        {description ? (
          <div className={styles.description}>{description}</div>
        ) : null}
      </div>

      {meta ? (
        <div className={[styles.meta, metaAlign === 'start' ? styles.metaStart : styles.metaEnd].join(' ')}>
          {meta}
        </div>
      ) : null}
    </div>
  );
}
