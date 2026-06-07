import styles from './AppCrashScreen.module.css';

export default function AppCrashScreen({
  title = 'Something went wrong',
  description = 'fitmacros hit an unexpected problem. You can try again without losing the whole session, or reload the page if the issue keeps happening.',
  scope = 'app',
  eyebrow = '',
  onRetry,
  primaryActionLabel = 'Try again',
  onSecondaryAction,
  secondaryActionLabel = '',
  onTertiaryAction,
  tertiaryActionLabel = '',
  supportingText = '',
  primaryActionDisabled = false,
  actionsAlign = 'start',
}) {
  const hasActions =
    typeof onRetry === 'function' ||
    (typeof onSecondaryAction === 'function' && secondaryActionLabel) ||
    (typeof onTertiaryAction === 'function' && tertiaryActionLabel);

  return (
    <div className={styles.shell} role="alert" aria-live="assertive">
      <div
        className={`${styles.card}${scope === 'screen' ? ` ${styles.screenCard}` : ''}`}
      >
        <div className={styles.eyebrow}>
          {eyebrow || (scope === 'screen' ? 'Screen recovery' : 'App recovery')}
        </div>

        <div className={styles.title}>{title}</div>

        <div className={styles.description}>{description}</div>

        {supportingText ? <div className={styles.supportingText}>{supportingText}</div> : null}

        {hasActions ? (
          <div className={`${styles.actions}${actionsAlign === 'end' ? ` ${styles.actionsEnd}` : ''}`}>
            {typeof onRetry === 'function' ? (
              <button
                type="button"
                onClick={onRetry}
                className={`${styles.button} ${styles.primaryButton}`}
                disabled={primaryActionDisabled}
                aria-disabled={primaryActionDisabled ? 'true' : undefined}
              >
                {primaryActionLabel}
              </button>
            ) : null}

            {typeof onSecondaryAction === 'function' && secondaryActionLabel ? (
              <button
                type="button"
                onClick={onSecondaryAction}
                className={`${styles.button} ${styles.secondaryButton}`}
              >
                {secondaryActionLabel}
              </button>
            ) : null}

            {typeof onTertiaryAction === 'function' && tertiaryActionLabel ? (
              <button
                type="button"
                onClick={onTertiaryAction}
                className={`${styles.button} ${styles.secondaryButton}`}
              >
                {tertiaryActionLabel}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
