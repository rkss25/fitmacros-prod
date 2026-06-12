import { Instagram, Facebook, Youtube } from 'lucide-react';

import styles from './PublicPageFormShell.module.css';

const socialLinks = [
  { label: 'Instagram', href: 'https://fitmacros.app', icon: Instagram, className: styles.instagram },
  { label: 'Facebook', href: 'https://fitmacros.app', icon: Facebook, className: styles.facebook },
  { label: 'TikTok', href: 'https://fitmacros.app', icon: TikTokIcon, className: styles.tiktok },
  { label: 'YouTube', href: 'https://fitmacros.app', icon: Youtube, className: styles.youtube },
];

function TikTokIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M16.6 5.82A4.28 4.28 0 0 1 13.4 2h-3.1v13.67a2.6 2.6 0 1 1-1.82-2.48V10a5.81 5.81 0 1 0 5.02 5.77V9.34A7.36 7.36 0 0 0 17.7 11V7.72a4.33 4.33 0 0 1-1.1-1.9Z" />
    </svg>
  );
}

function SocialIconLink({ item }) {
  const Icon = item.icon;

  return (
    <a
      href={item.href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${styles.socialIconLink} ${item.className}`}
      aria-label={item.label}
      title={item.label}
    >
      <Icon size={20} strokeWidth={2} aria-hidden="true" />
    </a>
  );
}

export default function PublicPageFormShell({
  eyebrow = '',
  title,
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
          <h1 className={styles.title}>{title}</h1>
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
