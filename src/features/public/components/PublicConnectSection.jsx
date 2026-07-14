import PublicSocialLinks from './PublicSocialLinks';
import styles from './PublicConnectSection.module.css';

export default function PublicConnectSection({ className = '', title = 'Connect with us' }) {
  const sectionClassName = [styles.section, className].filter(Boolean).join(' ');

  return (
    <div className={sectionClassName} aria-label="fitmacros social channels">
      <span className={styles.title}>{title}</span>
      <PublicSocialLinks className={styles.list} linkClassName={styles.link} />
    </div>
  );
}
