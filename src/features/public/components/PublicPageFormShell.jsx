import styles from './PublicPageFormShell.module.css';

const socialLinks = [
  { label: 'Instagram' },
  { label: 'Facebook' },
  { label: 'TikTok' },
  { label: 'YouTube' },
];

function SocialLinkPill({ label }) {
  return (
    <span className={styles.socialPill} aria-label={`${label} profile coming soon`} title={`${label} coming soon`}>
      {label}
    </span>
  );
}

export default function PublicPageFormShell({
  eyebrow = 'Contact us',
  title,
  description,
  formTitle = 'How can we help?',
  formDescription = '',
  children,
  showSocials = true,
}) {
  return (
    <section className={styles.shell}>
      <div className={styles.hero}>
        {eyebrow ? <span className={styles.eyebrow}>{eyebrow}</span> : null}
        <h1 className={styles.title}>{title}</h1>
        {description ? <p className={styles.description}>{description}</p> : null}
      </div>

      <div className={styles.formCard}>
        <div className={styles.formHeader}>
          <h2>{formTitle}</h2>
          {formDescription ? <p>{formDescription}</p> : null}
        </div>

        {children}

        {showSocials ? (
          <div className={styles.socialSection} aria-label="fitmacros social channels">
            <span className={styles.socialTitle}>Connect with us</span>
            <div className={styles.socialList}>
              {socialLinks.map((item) => (
                <SocialLinkPill key={item.label} label={item.label} />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
