import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';

import FormField, { controlClassName } from '../../../components/ui/FormField';
import IconButton from '../../../components/ui/IconButton';
import { appIcons } from '../../../components/ui/appIcons';
import { formatDateRangeDisplay } from '../../../lib/utils/dateRange';

import styles from './HistoryCustomRangeModal.module.css';

const CloseIcon = appIcons.actions.close;

export default function HistoryCustomRangeModal({
  open = false,
  range = { startDate: '', endDate: '' },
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
            surface="always"
            highlight="hover"
            size={18}
            strokeWidth={2.2}
          />
        </header>

        <div className={styles.fields}>
          <FormField label="From">
            <input
              className={[controlClassName, styles.control].join(' ')}
              type="date"
              value={draft.startDate}
              onChange={(event) => handleStartDateChange(event.target.value)}
            />
          </FormField>
          <FormField label="To">
            <input
              className={[controlClassName, styles.control].join(' ')}
              type="date"
              value={draft.endDate}
              min={draft.startDate || undefined}
              onChange={(event) => handleEndDateChange(event.target.value)}
            />
          </FormField>
        </div>
      </section>
    </div>,
    document.body
  );
}
