import Button from '../ui/Button';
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
              <Button
                variant="primary"
                size="normal"
                shape="rounded"
                onClick={onRetry}
                className={styles.button}
                disabled={primaryActionDisabled}
                aria-disabled={primaryActionDisabled ? 'true' : undefined}
              >
                {primaryActionLabel}
              </Button>
            ) : null}

            {typeof onSecondaryAction === 'function' && secondaryActionLabel ? (
              <Button
                variant="secondary"
                size="normal"
                shape="rounded"
                onClick={onSecondaryAction}
                className={styles.button}
              >
                {secondaryActionLabel}
              </Button>
            ) : null}

            {typeof onTertiaryAction === 'function' && tertiaryActionLabel ? (
              <Button
                variant="secondary"
                size="normal"
                shape="rounded"
                onClick={onTertiaryAction}
                className={styles.button}
              >
                {tertiaryActionLabel}
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
