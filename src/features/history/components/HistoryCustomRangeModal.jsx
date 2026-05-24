import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';

import ComposerActionBar from '../../../components/ui/ComposerActionBar';
import FormattedDateField from '../../../components/ui/FormattedDateField';
import { appIcons } from '../../../components/ui/appIcons';

import styles from './HistoryCustomRangeModal.module.css';

const PANEL_WIDTH = 340;
const PANEL_GAP = 8;
const VIEWPORT_PADDING = 10;

export default function HistoryCustomRangeModal({
  open = false,
  range = { startDate: '', endDate: '' },
  anchorRect = null,
  onApply,
  onClose,
}) {
  const CalendarIcon = appIcons.controls.calendar;
  const [draft, setDraft] = useState(() => ({
    startDate: range.startDate || '',
    endDate: range.endDate || '',
  }));

  useEffect(() => {
    if (!open) {
      return;
    }

    setDraft({
      startDate: range.startDate || '',
      endDate: range.endDate || '',
    });
  }, [open, range.endDate, range.startDate]);

  useEffect(() => {
    if (!open || typeof document === 'undefined') {
      return undefined;
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose?.();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose, open]);

  const panelStyle = useMemo(() => {
    if (!anchorRect || typeof window === 'undefined') {
      return undefined;
    }

    const viewportWidth = window.innerWidth;
    const preferredLeft = anchorRect.right - PANEL_WIDTH;
    const left = clamp(
      preferredLeft,
      VIEWPORT_PADDING,
      Math.max(VIEWPORT_PADDING, viewportWidth - PANEL_WIDTH - VIEWPORT_PADDING)
    );
    const top = Math.max(VIEWPORT_PADDING, anchorRect.bottom + PANEL_GAP);

    return {
      '--history-range-modal-top': `${top}px`,
      '--history-range-modal-left': `${left}px`,
    };
  }, [anchorRect]);

  if (!open || typeof document === 'undefined') {
    return null;
  }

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
    if (!draft.startDate || !draft.endDate) {
      return;
    }

    onApply?.({
      startDate: draft.startDate,
      endDate: draft.endDate,
    });
    onClose?.();
  }

  return createPortal(
    <div className={styles.backdrop} role="presentation" onMouseDown={onClose}>
      <section
        className={styles.panel}
        style={panelStyle}
        role="dialog"
        aria-modal="true"
        aria-label="Choose custom history range"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <div className={styles.titleWrap}>
            <CalendarIcon size={15} strokeWidth={2.2} aria-hidden="true" />
            <span>Custom Range</span>
          </div>
          <p className={styles.helperText}>Choose a start and end date, then tap check to apply.</p>
        </div>

        <div className={styles.fields}>
          <FieldBlock label="From">
            <FormattedDateField
              value={draft.startDate}
              onChange={handleStartDateChange}
              max={draft.endDate || undefined}
              ariaLabel="Select history start date"
              id="history-custom-start-date"
              name="history-custom-start-date"
              placeholder=""
            />
          </FieldBlock>
          <FieldBlock label="To">
            <FormattedDateField
              value={draft.endDate}
              onChange={handleEndDateChange}
              min={draft.startDate || undefined}
              ariaLabel="Select history end date"
              id="history-custom-end-date"
              name="history-custom-end-date"
              placeholder=""
            />
          </FieldBlock>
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
      </section>
    </div>,
    document.body
  );
}

function FieldBlock({ label, children }) {
  return (
    <div className={styles.fieldBlock}>
      <label className={styles.fieldLabel}>{label}</label>
      {children}
    </div>
  );
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
