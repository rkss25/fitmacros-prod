import { useId } from 'react';
import { appIcons } from '../ui/appIcons';

import DialogOverlay from '../ui/overlays/DialogOverlay';
import Card from '../ui/Card';
import Button from '../ui/Button';
import styles from './GoPremiumModal.module.css';

export default function GoPremiumModal({
  open = false,
  title = 'Unlock Premium',
  description = 'Start with a 14-day free trial, then keep full ranges, automation, planning tools, exports, and an ad-free workspace.',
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
          <div className={styles.badge}>
            <appIcons.premium.crown size={15} strokeWidth={2.9} />
            <span>Premium</span>
          </div>

          <div className={styles.content}>
            <div id={titleId} className={styles.title}>{title}</div>
            <div className={styles.description}>{description}</div>
          </div>

          <div className={styles.actions}>
            <Button variant="secondary" accentBorderOnInteraction onClick={onClose} noPressEffect>
              Maybe Later
            </Button>
            <Button variant="premium" onClick={onConfirm} noPressEffect>
              View Plans
            </Button>
          </div>
      </Card>
    </DialogOverlay>
  );
}
