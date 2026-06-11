import styles from './PublicPageFormShell.module.css';

function SupportInfoItem({ icon, title, body }) {
  return (
    <div className={styles.infoItem}>
      <span className={styles.infoIcon} aria-hidden="true">{icon}</span>
      <span className={styles.infoText}>
        <strong>{title}</strong>
        <span>{body}</span>
      </span>
    </div>
  );
}

export default function PublicPageFormShell({
  eyebrow = 'Support',
  title,
  description,
  formTitle = 'Send us a message',
  formDescription = '',
  infoTitle = 'Get in touch',
  infoDescription = '',
  infoItems = [],
  children,
}) {
  return (
    <section className={styles.shell}>
      <div className={styles.intro}>
        {eyebrow ? <span className={styles.eyebrow}>{eyebrow}</span> : null}
        <h1 className={styles.title}>{title}</h1>
        {description ? <p className={styles.description}>{description}</p> : null}
      </div>

      <div className={styles.layout}>
        <aside className={styles.infoPanel} aria-label={`${title} details`}>
          <div className={styles.infoHeader}>
            <span className={styles.infoBadge} aria-hidden="true">?</span>
            <h2>{infoTitle}</h2>
          </div>
          {infoDescription ? <p className={styles.infoDescription}>{infoDescription}</p> : null}
          {infoItems.length ? (
            <div className={styles.infoList}>
              {infoItems.map((item) => (
                <SupportInfoItem key={`${item.title}-${item.body}`} {...item} />
              ))}
            </div>
          ) : null}
        </aside>

        <div className={styles.formPanel}>
          <div className={styles.formHeader}>
            <h2>{formTitle}</h2>
            {formDescription ? <p>{formDescription}</p> : null}
          </div>
          {children}
        </div>
      </div>
    </section>
  );
}
