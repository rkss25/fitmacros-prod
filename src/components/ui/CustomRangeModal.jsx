import { useEffect, useMemo, useRef, useState } from 'react';

import DialogOverlay from './overlays/DialogOverlay';
import ComposerActionBar from './ComposerActionBar';
import FormattedDateField from './FormattedDateField';
import { SharedFieldBlock } from './SharedFormControls';
import { appIcons } from './appIcons';
import { MENU_PANEL_TRIGGER_GAP_PX } from './menuPanelGeometry';
import { getMenuPanelMotionClassName } from './menuPanelMotion';
import useMenuPresence from './useMenuPresence';

import styles from './CustomRangeModal.module.css';

const PANEL_WIDTH = 392;
const PANEL_ESTIMATED_HEIGHT = 244;
const PANEL_GAP = MENU_PANEL_TRIGGER_GAP_PX;
const VIEWPORT_PADDING = 10;

export default function CustomRangeModal({
  open = false,
  range = { startDate: '', endDate: '' },
  anchorRect = null,
  onApply,
  onClose,
  ariaLabel = 'Choose custom range',
  startDateId = 'custom-start-date',
  endDateId = 'custom-end-date',
}) {
  const CalendarIcon = appIcons.controls.calendar;
  const panelRef = useRef(null);
  const { isPresent: modalPresent, isExiting } = useMenuPresence(open);
  const [draft, setDraft] = useState(() => ({
    startDate: range.startDate || '',
    endDate: range.endDate || '',
  }));

  useEffect(() => {
    if (!open) return;

    setDraft({
      startDate: range.startDate || '',
      endDate: range.endDate || '',
    });
  }, [open, range.endDate, range.startDate]);

  useEffect(() => {
    if (!open || typeof document === 'undefined') {
      return undefined;
    }

    let closeArmed = false;
    const animationFrame = window.requestAnimationFrame(() => {
      closeArmed = true;
    });

    const closeOnScrollIntent = () => {
      if (closeArmed) {
        onClose?.();
      }
    };

    document.addEventListener('scroll', closeOnScrollIntent, true);
    document.addEventListener('wheel', closeOnScrollIntent, { passive: true, capture: true });
    document.addEventListener('touchmove', closeOnScrollIntent, { passive: true, capture: true });

    return () => {
      window.cancelAnimationFrame(animationFrame);
      document.removeEventListener('scroll', closeOnScrollIntent, true);
      document.removeEventListener('wheel', closeOnScrollIntent, true);
      document.removeEventListener('touchmove', closeOnScrollIntent, true);
    };
  }, [onClose, open]);

  const panelStyle = useMemo(() => {
    if (!anchorRect || typeof window === 'undefined') return undefined;

    const bounds = getAppViewportBounds();
    const availableWidth = Math.max(0, bounds.right - bounds.left);
    const resolvedPanelWidth = Math.min(PANEL_WIDTH, Math.max(availableWidth, 0));
    const anchorCenter = anchorRect.left + anchorRect.width / 2;
    const boundsCenter = bounds.left + availableWidth / 2;
    const preferredLeft = anchorCenter <= boundsCenter
      ? anchorRect.left
      : anchorRect.right - resolvedPanelWidth;
    const left = clamp(
      preferredLeft,
      bounds.left,
      Math.max(bounds.left, bounds.right - resolvedPanelWidth)
    );

    const belowTop = anchorRect.bottom + PANEL_GAP;
    const aboveTop = anchorRect.top - PANEL_GAP - PANEL_ESTIMATED_HEIGHT;
    const hasRoomBelow = belowTop + PANEL_ESTIMATED_HEIGHT <= bounds.bottom;
    const hasMoreRoomAbove = anchorRect.top - bounds.top > bounds.bottom - anchorRect.bottom;
    const placement = hasRoomBelow || !hasMoreRoomAbove ? 'bottom' : 'top';
    const preferredTop = placement === 'bottom' ? belowTop : aboveTop;
    const top = clamp(
      preferredTop,
      bounds.top,
      Math.max(bounds.top, bounds.bottom - Math.min(PANEL_ESTIMATED_HEIGHT, bounds.bottom - bounds.top))
    );
    const maxHeight = Math.max(160, bounds.bottom - top);

    return {
      '--custom-range-modal-top': `${top}px`,
      '--custom-range-modal-left': `${left}px`,
      '--custom-range-modal-width': `${resolvedPanelWidth}px`,
      '--custom-range-modal-max-height': `${maxHeight}px`,
      '--fm-menu-panel-enter-y': placement === 'top' ? 'var(--motion-distance-panel, 4px)' : 'calc(var(--motion-distance-panel, 4px) * -1)',
      '--fm-menu-panel-exit-y': placement === 'top' ? 'var(--motion-distance-panel, 4px)' : 'calc(var(--motion-distance-panel, 4px) * -1)',
    };
  }, [anchorRect]);

  if (!modalPresent) return null;

  function handleStartDateChange(value) {
    setDraft((current) => ({
      startDate: value,
      endDate: current.endDate && value && current.endDate < value ? value : current.endDate,
    }));
  }

  function handleEndDateChange(value) {
    setDraft((current) => ({
      startDate: current.startDate && value && current.startDate > value ? value : current.startDate,
      endDate: value,
    }));
  }

  function handleApply() {
    if (!draft.startDate || !draft.endDate) return;

    onApply?.({
      startDate: draft.startDate,
      endDate: draft.endDate,
    });
    onClose?.();
  }

  return (
    <DialogOverlay
      open={modalPresent}
      onClose={onClose}
      className={styles.overlayRoot}
      backdropClassName={styles.backdrop}
      panelLayerClassName={styles.panelLayer}
      panelClassName={[styles.panel, getMenuPanelMotionClassName({ isExiting })].join(' ')}
      panelStyle={panelStyle}
      panelRef={panelRef}
      ariaLabel={ariaLabel}
      backdropAs="div"
      closeOnBackdrop={open}
      closeOnEscape={open}
    >
        <div className={styles.header}>
          <div className={styles.titleWrap}>
            <CalendarIcon size={15} strokeWidth={2.2} aria-hidden="true" />
            <span>Custom Range</span>
          </div>
          <p className={styles.helperText}>Choose a start and end date, then tap check to apply.</p>
        </div>

        <div className={styles.fields}>
          <SharedFieldBlock label="From" htmlFor={startDateId} className={styles.fieldBlock} labelClassName={styles.fieldLabel}>
            <FormattedDateField
              value={draft.startDate}
              onChange={handleStartDateChange}
              max={draft.endDate || undefined}
              ariaLabel="Select start date"
              id={startDateId}
              name={startDateId}
              placeholder=""
            />
          </SharedFieldBlock>
          <SharedFieldBlock label="To" htmlFor={endDateId} className={styles.fieldBlock} labelClassName={styles.fieldLabel}>
            <FormattedDateField
              value={draft.endDate}
              onChange={handleEndDateChange}
              min={draft.startDate || undefined}
              ariaLabel="Select end date"
              id={endDateId}
              name={endDateId}
              placeholder=""
            />
          </SharedFieldBlock>
        </div>

        <div className={styles.footer}>
          <ComposerActionBar
            onCancel={onClose}
            onConfirm={handleApply}
            cancelTitle="Cancel custom range"
            confirmTitle="Apply custom range"
            loadingTitle="Applying…"
            successTitle="Applied"
            confirmDisabled={!draft.startDate || !draft.endDate}
          />
        </div>
    </DialogOverlay>
  );
}

function getAppViewportBounds() {
  const viewportWidth = window.innerWidth || document.documentElement.clientWidth || 0;
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 0;
  const frame = document.querySelector('.fitmacros-content-frame');
  const frameRect = frame?.getBoundingClientRect?.();
  const innerRect = frame?.firstElementChild?.getBoundingClientRect?.();
  const horizontalRect = innerRect && innerRect.width > 0 ? innerRect : frameRect;
  const verticalRect = frameRect && frameRect.height > 0 ? frameRect : null;

  return {
    left: Math.max(VIEWPORT_PADDING, horizontalRect?.left ?? VIEWPORT_PADDING),
    right: Math.min(viewportWidth - VIEWPORT_PADDING, horizontalRect?.right ?? viewportWidth - VIEWPORT_PADDING),
    top: Math.max(VIEWPORT_PADDING, verticalRect?.top ?? VIEWPORT_PADDING),
    bottom: Math.min(viewportHeight - VIEWPORT_PADDING, verticalRect?.bottom ?? viewportHeight - VIEWPORT_PADDING),
  };
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
