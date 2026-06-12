import styles from './PublicPageFormShell.module.css';

function InstagramIcon(props) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none"/></svg>;
}

function FacebookIcon(props) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>;
}

function TikTokIcon(props) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}><path d="M16.6 5.82A4.28 4.28 0 0 1 13.4 2h-3.1v13.67a2.6 2.6 0 1 1-1.82-2.48V10a5.81 5.81 0 1 0 5.02 5.77V9.34A7.36 7.36 0 0 0 17.7 11V7.72a4.33 4.33 0 0 1-1.1-1.9z"/></svg>;
}

function YouTubeIcon(props) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}><path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.96-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58zM9.75 15.02V8.98L15.5 12l-5.75 3.02z"/></svg>;
}

const socialLinks = [
  { label: 'Instagram', href: 'https://fitmacros.app', icon: InstagramIcon },
  { label: 'Facebook', href: 'https://fitmacros.app', icon: FacebookIcon },
  { label: 'TikTok', href: 'https://fitmacros.app', icon: TikTokIcon },
  { label: 'YouTube', href: 'https://fitmacros.app', icon: YouTubeIcon },
];

function SocialIconLink({ item }) {
  const Icon = item.icon;

  return (
    <a
      href={item.href}
      target="_blank"
      rel="noopener noreferrer"
      className={`fm-public-social-link ${styles.socialIconLink}`}
      aria-label={item.label}
      title={item.label}
    >
      <Icon />
    </a>
  );
}

function renderHighlightedTitle(title, highlight = '') {
  const titleText = String(title || '');
  const highlightText = String(highlight || '').trim();
  if (!titleText || !highlightText) return titleText;

  const highlightIndex = titleText.toLowerCase().indexOf(highlightText.toLowerCase());
  if (highlightIndex < 0) return titleText;

  const before = titleText.slice(0, highlightIndex);
  const match = titleText.slice(highlightIndex, highlightIndex + highlightText.length);
  const after = titleText.slice(highlightIndex + highlightText.length);

  return (
    <>
      {before}
      <span className={styles.titleAccent}>{match}</span>
      {after}
    </>
  );
}

export default function PublicPageFormShell({
  eyebrow = '',
  title,
  titleAccent = '',
  description,
  formTitle = 'Send us a message',
  formDescription = '',
  heroImage = '',
  children,
  showSocials = true,
}) {
  const shellStyle = heroImage ? { '--public-form-hero-image': `url(${heroImage})` } : undefined;

  return (
    <section className={styles.shell} style={shellStyle}>
      <div className={styles.hero}>
        <div className={styles.heroInner}>
          {eyebrow ? <span className={styles.eyebrow}>{eyebrow}</span> : null}
          <h1 className={styles.title}>{renderHighlightedTitle(title, titleAccent)}</h1>
          {description ? <p className={styles.description}>{description}</p> : null}
        </div>
      </div>

      <div className={styles.formCard}>
        <div className={styles.formInner}>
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
                  <SocialIconLink key={item.label} item={item} />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
