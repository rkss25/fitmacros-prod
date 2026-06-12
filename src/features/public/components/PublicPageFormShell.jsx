import PublicSocialLinks from './PublicSocialLinks';
import styles from './PublicPageFormShell.module.css';

const SPACING_CLASS_NAMES = {
  default: '',
  publicNonHero: styles.publicNonHero,
};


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
  spacing = 'default',
}) {
  const shellStyle = heroImage ? { '--public-form-hero-image': `url(${heroImage})` } : undefined;

  const spacingClassName = SPACING_CLASS_NAMES[spacing] || SPACING_CLASS_NAMES.default;
  const shellClassName = [styles.shell, spacingClassName].filter(Boolean).join(' ');

  return (
    <section className={shellClassName} style={shellStyle}>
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
              <PublicSocialLinks className={styles.socialList} linkClassName={styles.socialIconLink} />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
