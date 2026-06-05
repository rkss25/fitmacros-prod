import { useId } from 'react';
import { appIcons } from '../ui/appIcons';

import DialogOverlay from '../ui/overlays/DialogOverlay';
import Card from '../ui/Card';
import Button from '../ui/Button';
import styles from './GoPremiumModal.module.css';

export default function GoPremiumModal({
  open = false,
  title = 'Premium Feature',
  description = 'This feature is available for Premium users.',
  onClose,
  onConfirm,
}) {
  const titleId = useId();
  if (!open) {
    return null;
  }

  return (
    <DialogOverlay
      open={open}
      onClose={onClose}
      className={styles.overlayWrap}
      backdropClassName={styles.backdrop}
      panelLayerClassName={styles.panelWrap}
      ariaLabelledBy={titleId}
      backdropAriaLabel="Close premium prompt"
      lockBodyScroll
      trapFocus
      centered
    >
      <Card className={styles.card} padding="18px">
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
    </DialogOverlay>
  );
}
