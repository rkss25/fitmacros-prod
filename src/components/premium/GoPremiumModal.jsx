import { useEffect, useId, useRef } from 'react';
import { appIcons } from '../ui/appIcons';

import Card from '../ui/Card';
import Button from '../ui/Button';
import useFocusTrap from '../../lib/hooks/useFocusTrap';

import styles from './GoPremiumModal.module.css';

export default function GoPremiumModal({
  open = false,
  title = 'Premium Feature',
  description = 'This feature is available for Premium users.',
  onClose,
  onConfirm,
}) {
  const titleId = useId();
  const dialogRef = useRef(null);

  useFocusTrap({ enabled: open, containerRef: dialogRef, onClose });

  useEffect(() => {
    if (!open || typeof document === 'undefined') {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  if (!open) {
    return null;
  }

  return (
    <div className={styles.overlayWrap} role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <button
        type="button"
        aria-label="Close premium prompt"
        data-no-press="true"
        onClick={onClose}
        className={styles.backdrop}
      />
      <div className={styles.panelWrap}>
        <Card ref={dialogRef} className={styles.card} padding="18px">
          <button
            type="button"
            data-no-press="true"
            onClick={onClose}
            className={styles.closeButton}
            aria-label="Close premium prompt"
            title="Close"
          >
            <appIcons.premium.close size={18} strokeWidth={2.2} />
          </button>

          <div className={styles.badge}>
            <appIcons.premium.crown size={14} strokeWidth={2.2} />
            <span>Premium Feature</span>
          </div>

          <div className={styles.content}>
            <div id={titleId} className={styles.title}>{title}</div>
            <div className={styles.description}>{description}</div>
          </div>

          <div className={styles.actions}>
            <Button variant="secondary" onClick={onClose} noPressEffect>
              Maybe Later
            </Button>
            <Button variant="premium" onClick={onConfirm} noPressEffect>
              Go Premium
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
