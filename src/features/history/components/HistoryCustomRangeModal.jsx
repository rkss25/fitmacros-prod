import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';

import FormattedDateField from '../../../components/ui/FormattedDateField';
import IconButton from '../../../components/ui/IconButton';
import { appIcons } from '../../../components/ui/appIcons';
import { formatDateRangeDisplay } from '../../../lib/utils/dateRange';

import styles from './HistoryCustomRangeModal.module.css';

const CloseIcon = appIcons.actions.close;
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

  const summary = useMemo(() => {
    if (draft.startDate && draft.endDate) {
      return `${formatDateRangeDisplay(draft.startDate)} — ${formatDateRangeDisplay(draft.endDate)}`;
    }

    if (draft.startDate) {
      return `From ${formatDateRangeDisplay(draft.startDate)}`;
    }

    return 'Select a start and end date';
  }, [draft.endDate, draft.startDate]);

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

  function applyIfComplete(nextDraft) {
    if (nextDraft.startDate && nextDraft.endDate) {
      onApply?.(nextDraft);
      onClose?.();
    }
  }

  function handleStartDateChange(value) {
    const nextDraft = {
      startDate: value,
      endDate: draft.endDate && value && draft.endDate < value ? '' : draft.endDate,
    };

    setDraft(nextDraft);
  }

  function handleEndDateChange(value) {
    const nextDraft = {
      startDate: draft.startDate,
      endDate: value,
    };

    setDraft(nextDraft);
    applyIfComplete(nextDraft);
  }

  return createPortal(
    <div className={styles.backdrop} role="presentation" onMouseDown={onClose}>
      <section
        className={styles.panel}
        style={panelStyle}
        role="dialog"
        aria-modal="true"
        aria-labelledby="history-range-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className={styles.header}>
          <div className={styles.copy}>
            <h2 id="history-range-modal-title" className={styles.title}>Custom range</h2>
            <p className={styles.subtitle}>{summary}</p>
          </div>
          <IconButton
            icon={CloseIcon}
            onClick={onClose}
            title="Close custom range"
            surface="hover"
            highlight="hover"
            size={18}
            strokeWidth={2.2}
          />
        </header>

        <div className={styles.fields}>
          <FieldBlock label="From">
            <FormattedDateField
              value={draft.startDate}
              onChange={handleStartDateChange}
              ariaLabel="Select history start date"
              id="history-custom-start-date"
              name="history-custom-start-date"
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
            />
          </FieldBlock>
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
