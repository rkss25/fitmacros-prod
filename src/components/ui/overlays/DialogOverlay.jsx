import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

import useFocusTrap from '../../../lib/hooks/useFocusTrap';

import styles from './DialogOverlay.module.css';

function cx(...values) {
  return values.filter(Boolean).join(' ');
}

export default function DialogOverlay({
  open = false,
  onClose,
  children,
  className = '',
  backdropClassName = '',
  panelLayerClassName = '',
  panelClassName = '',
  panelStyle,
  role = 'dialog',
  ariaModal = true,
  ariaLabel,
  ariaLabelledBy,
  closeOnBackdrop = true,
  closeOnEscape = true,
  lockBodyScroll = false,
  trapFocus = false,
  centered = false,
  scrollable = false,
  backdropAs = 'button',
  backdropAriaLabel = 'Close dialog',
  onPanelMouseDown,
}) {
  const panelRef = useRef(null);

  useFocusTrap({
    enabled: Boolean(open && trapFocus),
    containerRef: panelRef,
    onClose,
  });

  useEffect(() => {
    if (!open || !closeOnEscape || typeof document === 'undefined') {
      return undefined;
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose?.();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [closeOnEscape, onClose, open]);

  useEffect(() => {
    if (!open || !lockBodyScroll || typeof document === 'undefined') {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [lockBodyScroll, open]);

  if (!open || typeof document === 'undefined') {
    return null;
  }

  const handleBackdropPress = closeOnBackdrop ? onClose : undefined;
  const backdrop =
    backdropAs === 'button' ? (
      <button
        type="button"
        aria-label={backdropAriaLabel}
        data-no-press="true"
        className={cx(styles.backdrop, backdropClassName)}
        onClick={handleBackdropPress}
      />
    ) : (
      <div
        role="presentation"
        className={cx(styles.backdrop, backdropClassName)}
        onMouseDown={handleBackdropPress}
      />
    );

  return createPortal(
    <div
      className={cx(styles.root, className)}
      role={role}
      aria-modal={ariaModal || undefined}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
    >
      {backdrop}

      <div
        ref={panelRef}
        className={cx(
          styles.panelLayer,
          centered ? styles.centered : '',
          scrollable ? styles.scrollable : '',
          panelLayerClassName
        )}
      >
        <div
          className={panelClassName}
          style={panelStyle}
          onMouseDown={(event) => {
            event.stopPropagation();
            onPanelMouseDown?.(event);
          }}
        >
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}
