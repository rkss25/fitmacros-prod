import styles from './OnboardingShared.module.css';

export default function QuestionFrame({ eyebrow, icon: Icon, iconColor, title, description, children }) {
  return (
    <section className={styles.questionFrame}>
      <div className={styles.questionCopy}>
        {Icon ? (
          <Icon
            className={styles.questionLucideIcon}
            size={52}
            strokeWidth={2.1}
            style={{ '--icon-color': iconColor || 'var(--color-brand-accent)' }}
            aria-hidden="true"
          />
        ) : null}
        {eyebrow ? <div className={styles.questionEyebrow}>{eyebrow}</div> : null}
        <div className={styles.questionTitle}>{title}</div>
        {description ? <div className={styles.questionDescription}>{description}</div> : null}
      </div>
      <div className={styles.questionContent}>{children}</div>
    </section>
  );
}
