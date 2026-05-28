import { useEffect } from 'react';
import { X } from 'lucide-react';
import { appIcons } from './appIcons';

import styles from './ToastNotice.module.css';

export default function ToastNotice({
  open = false,
  variant = 'info',
  message = '',
  onClose,
  duration = 2000,
  placement = 'top',
}) {
  useEffect(() => {
    if (!open || !message) return undefined;

    const timer = window.setTimeout(() => {
      onClose?.();
    }, duration);

    return () => window.clearTimeout(timer);
  }, [open, message, onClose, duration]);

  if (!open || !message) return null;

  const icon = getIcon(variant);

  return (
    <div
      className={placement === 'center' ? styles.viewportCenter : styles.viewportTop}
      aria-live="polite"
      aria-atomic="true"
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
      </div>
    </div>
  );
}

function getIcon(variant) {
  if (variant === 'success') {
    return <appIcons.feedback.success size={14} strokeWidth={2.45} />;
  }

  if (variant === 'error') {
    return <X size={14} strokeWidth={2.55} />;
  }

  if (variant === 'warning') {
    return <appIcons.feedback.error size={14} strokeWidth={2.25} />;
  }

  return <appIcons.feedback.info size={14} strokeWidth={2.25} />;
}
