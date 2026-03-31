import { useEffect, useId, useRef } from 'react';
import { Crown, X } from 'lucide-react';

import Card from '../ui/Card';
import Button from '../ui/Button';
import { createTextStyle } from '../../styles/typography';
import useFocusTrap from '../../lib/hooks/useFocusTrap';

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
    <div style={overlayWrapStyle} role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <button
        type="button"
        aria-label="Close premium prompt"
        data-no-press="true"
        onClick={onClose}
        style={backdropStyle}
      />
      <div style={panelWrapStyle}>
        <Card ref={dialogRef} style={cardStyle} padding="18px">
          <button
            type="button"
            data-no-press="true"
            onClick={onClose}
            style={closeButtonStyle}
            aria-label="Close premium prompt"
            title="Close"
          >
            <X size={18} strokeWidth={2.2} />
          </button>

          <div style={badgeStyle}>
            <Crown size={14} strokeWidth={2.2} />
            <span>Premium Feature</span>
          </div>

          <div style={contentStyle}>
            <div id={titleId} style={titleStyle}>{title}</div>
            <div style={descriptionStyle}>{description}</div>
          </div>

          <div style={actionsStyle}>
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

const overlayWrapStyle = {
  position: 'fixed',
  inset: 0,
  zIndex: 1400,
};

const backdropStyle = {
  position: 'absolute',
  inset: 0,
  border: 'none',
  background: 'rgba(15, 23, 42, 0.46)',
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
  cursor: 'pointer',
};

const panelWrapStyle = {
  position: 'relative',
  zIndex: 1,
  minHeight: '100%',
  display: 'grid',
  placeItems: 'center',
  padding: '18px 14px',
};

const cardStyle = {
  width: 'min(100%, 360px)',
  display: 'grid',
  gap: 14,
  position: 'relative',
  borderColor: 'color-mix(in srgb, var(--warning) 28%, var(--border))',
  background:
    'linear-gradient(180deg, color-mix(in srgb, var(--warning) 10%, var(--surface-elevated)) 0%, var(--surface) 100%)',
};

const closeButtonStyle = {
  position: 'absolute',
  top: 10,
  right: 10,
  width: 44,
  height: 44,
  borderRadius: 999,
  border: '1px solid var(--divider)',
  background: 'var(--surface)',
  color: 'var(--text-muted)',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
};

const badgeStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  width: 'fit-content',
  minHeight: 28,
  padding: '0 10px',
  borderRadius: 999,
  background: 'color-mix(in srgb, var(--warning) 16%, transparent)',
  color: 'var(--orange)',
  border: '1px solid color-mix(in srgb, var(--warning) 24%, transparent)',
  ...createTextStyle('badge'),
};

const contentStyle = {
  display: 'grid',
  gap: 8,
};

const titleStyle = createTextStyle('sectionTitle', {
  color: 'var(--text)',
});

const descriptionStyle = createTextStyle('body', {
  color: 'var(--text-muted)',
  lineHeight: 'var(--line-height-relaxed)',
});

const actionsStyle = {
  display: 'flex',
  justifyContent: 'flex-end',
  flexWrap: 'wrap',
  gap: 8,
};

// FILE: /src/components/premium/GoPremiumModal.jsx
