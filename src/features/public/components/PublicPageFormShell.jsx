import styles from './PublicPageFormShell.module.css';

export default function PublicPageFormShell({ eyebrow = 'Support', title, description, children }) {
  return (
    <section className={styles.shell}>
      <div className={styles.header}>
        <div className={styles.eyebrowRow}>
          <span className={styles.eyebrowDot} aria-hidden="true" />
          <span className={styles.eyebrow}>{eyebrow}</span>
        </div>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.description}>{description}</p>
      </div>
      <div className={styles.panel}>{children}</div>
    </section>
  );
}
