import styles from './PublicPageFormShell.module.css';

export default function PublicPageFormShell({ title, description, children }) {
  return (
    <section className={styles.card}>
      <div className={styles.header}>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.description}>{description}</p>
      </div>
      {children}
    </section>
  );
}
