import { CalendarDays, Infinity as InfinityIcon, Repeat2 } from 'lucide-react';
import { useEffect, useRef } from 'react';

import CompactDayOfWeekSelector from '../../../components/ui/CompactDayOfWeekSelector';
import FormattedDateField from '../../../components/ui/FormattedDateField';
import HelperTooltip from '../../../components/ui/HelperTooltip';
import { PRODUCT_INLINE_HELPER_TOOLTIP_PROPS } from '../../../components/ui/helperTooltipConfig';
import { getTodayKey } from '../../../lib/utils/date';
import { RECURRING_DAY_OPTIONS } from '../lib/recurringTemplateConfig';
import styles from './RecurringTemplateSettingsCard.module.css';

export default function RecurringTemplateSettingsCard({
  template,
  form,
  onFieldChange,
  disabled = false,
}) {
  const cardRef = useRef(null);
  const todayKey = getTodayKey();
  const startDateMin =
    form.startDate && form.startDate < todayKey ? form.startDate : todayKey;
  const calculatedEndDateMin = maxIsoDate(todayKey, form.startDate || todayKey);
  const endDateMin =
    form.endDate && form.endDate < calculatedEndDateMin
      ? form.endDate
      : calculatedEndDateMin;

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      cardRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
        inline: 'nearest',
      });
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  function handleModePointerDown(event) {
    event.preventDefault();
  }

  function handleModeSelect(mode, event) {
    onFieldChange('mode', mode);
    event.currentTarget.blur();
  }

  return (
    <div ref={cardRef} className={styles.card}>
      <div className={styles.heroCard}>
        <div className={styles.heroIcon} aria-hidden="true">
          <Repeat2 size={20} strokeWidth={2.35} />
        </div>
        <div className={styles.heroCopy}>
          <h3 className={styles.heroTitle}>{template.name}</h3>
          <p className={styles.heroText}>Choose the days and date range for this saved food.</p>
        </div>
      </div>

      <div className={styles.sectionCard}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionTitleWrap}>
            <Repeat2 size={15} strokeWidth={2.2} />
            <span>Auto-log status</span>
          </div>
          <HelperTooltip
            text="Logs on selected weekdays within the active date range."
            ariaLabel={`Recurring rule information for ${template.name}`}
            {...PRODUCT_INLINE_HELPER_TOOLTIP_PROPS}
          />
        </div>

        <div className={styles.controlsRow}>
          <label className={styles.toggleLabel} htmlFor="recurring-enabled">
            <input
              id="recurring-enabled"
              name="recurring-enabled"
              type="checkbox"
              checked={form.enabled}
              onChange={(event) => onFieldChange('enabled', event.target.checked)}
              disabled={disabled}
            />
            <span>Enable auto-log</span>
          </label>

          <div className={styles.modeGroup} aria-label="Auto-log duration">
            <button
              type="button"
              data-no-press="true"
              onMouseDown={handleModePointerDown}
              onPointerDown={handleModePointerDown}
              onClick={(event) => handleModeSelect('infinite', event)}
              disabled={disabled || !form.enabled}
              className={[
                styles.modeButton,
                form.isInfinite ? styles.modeButtonActive : '',
                disabled || !form.enabled ? styles.modeButtonDisabled : '',
              ].filter(Boolean).join(' ')}
            >
              <InfinityIcon size={14} strokeWidth={2.1} />
              <span>Infinity</span>
            </button>

            <button
              type="button"
              data-no-press="true"
              onMouseDown={handleModePointerDown}
              onPointerDown={handleModePointerDown}
              onClick={(event) => handleModeSelect('custom', event)}
              disabled={disabled || !form.enabled}
              className={[
                styles.modeButton,
                !form.isInfinite ? styles.modeButtonActive : '',
                disabled || !form.enabled ? styles.modeButtonDisabled : '',
              ].filter(Boolean).join(' ')}
            >
              <CalendarDays size={14} strokeWidth={2.1} />
              <span>Custom</span>
            </button>
          </div>
        </div>
      </div>

      <div className={styles.sectionCard}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionTitleWrap}>
            <CalendarDays size={15} strokeWidth={2.2} />
            <span>Schedule</span>
          </div>
        </div>

        <div className={styles.fieldBlock}>
          <label className={styles.fieldLabel}>Days of Week</label>
          <CompactDayOfWeekSelector
            options={RECURRING_DAY_OPTIONS}
            values={form.daysOfWeek}
            onToggle={(value) => onFieldChange('toggleDay', value)}
            disabled={disabled || !form.enabled}
          />
        </div>

        <div className={styles.fieldsRow}>
          <FieldBlock label="From">
            <FormattedDateField
              value={form.startDate}
              onChange={(value) => onFieldChange('startDate', value)}
              min={startDateMin}
              ariaLabel="Select recurring start date"
              inputId="recurring-start-date"
              inputName="recurring-start-date"
              disabled={disabled || !form.enabled}
            />
          </FieldBlock>

          <FieldBlock label="To">
            <FormattedDateField
              value={form.endDate}
              onChange={(value) => onFieldChange('endDate', value)}
              min={endDateMin}
              ariaLabel="Select recurring end date"
              inputId="recurring-end-date"
              inputName="recurring-end-date"
              disabled={disabled || !form.enabled || form.isInfinite}
            />
          </FieldBlock>
        </div>
      </div>
    </div>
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

function maxIsoDate(left, right) {
  return left > right ? left : right;
}
