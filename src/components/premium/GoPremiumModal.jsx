import { useId } from 'react';
import { appIcons } from '../ui/appIcons';

import DialogOverlay from '../ui/overlays/DialogOverlay';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { usePlanSummary } from '../../stores/billingStore.selectors';
import styles from './GoPremiumModal.module.css';

function buildDefaultPromptCopy(planSummary = {}) {
  if (planSummary?.trialUsed) {
    return {
      description: 'Premium unlocks full ranges, repeat-meal automation, planning tools, exports, and an ad-free workspace. Your one-time trial has already been used, so checkout continues as a paid subscription.',
      cta: 'View Premium',
    };
  }

  return {
    description: 'Premium unlocks full ranges, repeat-meal automation, planning tools, exports, and an ad-free workspace. New Premium subscribers get one 14-day trial.',
    cta: 'View Premium',
  };
}

export default function GoPremiumModal({
  open = false,
  title = 'Unlock Premium',
  description = '',
  confirmLabel = '',
  onClose,
  onConfirm,
}) {
  const titleId = useId();
  const planSummary = usePlanSummary();
  const defaultCopy = buildDefaultPromptCopy(planSummary);
  const resolvedDescription = description || defaultCopy.description;
  const resolvedConfirmLabel = confirmLabel || defaultCopy.cta;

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
            <div className={styles.description}>{resolvedDescription}</div>
          </div>

          <div className={styles.actions}>
            <Button variant="secondary" accentBorderOnInteraction onClick={onClose} noPressEffect>
              Maybe Later
            </Button>
            <Button variant="premium" onClick={onConfirm} noPressEffect>
              {resolvedConfirmLabel}
            </Button>
          </div>
      </Card>
    </DialogOverlay>
  );
}
