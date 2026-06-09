import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import Button from './Button';
import { appIcons } from './appIcons';

import styles from './ToastNotice.module.css';

export default function ToastNotice({
  open = false,
  variant = 'info',
  message = '',
  onClose,
  duration = 2000,
  placement = 'top',
  dismissible = false,
  persistent = false,
  actionLabel = '',
  actionAriaLabel = '',
  onAction,
  onDismiss,
  toastKey = 0,
}) {
  useEffect(() => {
    if (!open || !message || persistent || duration == null || duration <= 0) return undefined;

    const timer = window.setTimeout(() => {
      onClose?.();
    }, duration);

    return () => window.clearTimeout(timer);
  }, [open, message, onClose, duration, persistent, toastKey]);

  if (!open || !message) return null;

  const icon = getIcon(variant);
  const hasAction = Boolean(actionLabel && onAction);
  const shouldShowDismiss = Boolean(dismissible);

  const toast = (
    <div
      className={placement === 'center' ? styles.viewportCenter : styles.viewportTop}
      aria-live={variant === 'error' ? 'assertive' : 'polite'}
      aria-atomic="true"
      data-toast-layer="global"
    >
      <div
        role="status"
        data-variant={variant}
        className={[
          styles.toast,
          variant === 'success'
            ? styles.success
            : variant === 'error'
              ? styles.error
              : variant === 'warning'
                ? styles.warning
                : styles.info,
        ].join(' ')}
      >
        <span className={styles.iconWrap}>{icon}</span>
        <span className={styles.message}>{message}</span>
        {(hasAction || shouldShowDismiss) ? (
          <span className={styles.actions}>
            {shouldShowDismiss ? (
              <Button
                variant="secondary"
                size="toast"
                accentBorderOnInteraction
                className={styles.dismissButton}
                onClick={() => {
                  onDismiss?.();
                  onClose?.();
                }}
              >
                Dismiss
              </Button>
            ) : null}
            {hasAction ? (
              <Button
                variant="primary"
                size="toast"
                className={styles.actionButton}
                aria-label={actionAriaLabel || actionLabel}
                onClick={() => {
                  onAction?.();
                }}
              >
                {actionLabel}
              </Button>
            ) : null}
          </span>
        ) : null}
      </div>
    </div>
  );

  if (typeof document === 'undefined') {
    return toast;
  }

  return createPortal(toast, document.body);
}

function getIcon(variant) {
  if (variant === 'success') {
    return <appIcons.feedback.success size={14} strokeWidth={2.45} />;
  }

  if (variant === 'error') {
    return <X size={14} strokeWidth={2.55} />;
  }

  if (variant === 'warning') {
    return <span className={styles.warningBang} aria-hidden="true">!</span>;
  }

  return <appIcons.feedback.info size={14} strokeWidth={2.25} />;
}
