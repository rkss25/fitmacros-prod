import { useEffect, useMemo, useState } from 'react';

import DialogOverlay from './overlays/DialogOverlay';
import ComposerActionBar from './ComposerActionBar';
import FormattedDateField from './FormattedDateField';
import { SharedFieldBlock } from './SharedFormControls';
import { appIcons } from './appIcons';

import styles from './CustomRangeModal.module.css';

const PANEL_WIDTH = 340;
const PANEL_GAP = 8;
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

  const panelStyle = useMemo(() => {
    if (!anchorRect || typeof window === 'undefined') return undefined;

    const viewportWidth = window.innerWidth;
    const preferredLeft = anchorRect.right - PANEL_WIDTH;
    const left = clamp(
      preferredLeft,
      VIEWPORT_PADDING,
      Math.max(VIEWPORT_PADDING, viewportWidth - PANEL_WIDTH - VIEWPORT_PADDING)
    );
    const top = Math.max(VIEWPORT_PADDING, anchorRect.bottom + PANEL_GAP);

    return {
      '--custom-range-modal-top': `${top}px`,
      '--custom-range-modal-left': `${left}px`,
    };
  }, [anchorRect]);

  if (!open) return null;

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
      open={open}
      onClose={onClose}
      className={styles.overlayRoot}
      backdropClassName={styles.backdrop}
      panelClassName={styles.panel}
      panelStyle={panelStyle}
      ariaLabel={ariaLabel}
      backdropAs="div"
      closeOnBackdrop
      closeOnEscape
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

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
