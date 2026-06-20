
import Button from '../../../components/ui/Button';
import CheckboxField from '../../../components/ui/CheckboxField';
import CompactDayOfWeekSelector from '../../../components/ui/CompactDayOfWeekSelector';
import ComposerFoodSummary from '../../../components/ui/ComposerFoodSummary';
import ComposerSectionCard from '../../../components/ui/ComposerSectionCard';
import FormattedDateField from '../../../components/ui/FormattedDateField';
import { SharedFieldBlock } from '../../../components/ui/SharedFormControls';
import { appIcons } from '../../../components/ui/appIcons';
import { getTodayKey } from '../../../lib/utils/date';
import { RECURRING_DAY_OPTIONS } from '../lib/recurringTemplateConfig';
import styles from './RecurringTemplateSettingsCard.module.css';

const AutoLogIcon = appIcons.actions.autoLog;

export default function RecurringTemplateSettingsCard({
  template,
  form,
  onFieldChange,
  disabled = false,
}) {
  const todayKey = getTodayKey();
  const startDateMin =
    form.startDate && form.startDate < todayKey ? form.startDate : todayKey;
  const calculatedEndDateMin = maxIsoDate(todayKey, form.startDate || todayKey);
  const endDateMin =
    form.endDate && form.endDate < calculatedEndDateMin
      ? form.endDate
      : calculatedEndDateMin;

  function handleModePointerDown(event) {
    event.preventDefault();
  }

  function handleModeSelect(mode, event) {
    onFieldChange('mode', mode);
    event.currentTarget.blur();
  }

  return (
    <div className={styles.card}>
      <ComposerFoodSummary
        form={template}
        kcal={Number(template.kcal || 0)}
        foodIconId={template.foodIconId || ''}
                    foodImage={template.foodImage || null}
        category={template.category || ''}
        foodIconLabel={template.name ? `${template.name} icon` : 'Template food icon'}
        showFoodIconPicker={false}
        macroSubtitle={`${Number(template.kcal || 0)} kcal from this saved food`}
      />

      <ComposerSectionCard icon={AutoLogIcon} title="Status">

        <div className={styles.controlsRow}>
          <CheckboxField
            id="recurring-enabled"
            name="recurring-enabled"
            label="Enable"
            checked={form.enabled}
            onChange={(checked) => onFieldChange('enabled', checked)}
            disabled={disabled}
          />

          <div className={styles.modeGroup} aria-label="Auto-log duration">
            <Button
              variant={form.enabled && form.isInfinite ? 'primary' : 'secondary'}
              size="compact"
              fullWidth
              data-no-press="true"
              onMouseDown={handleModePointerDown}
              onPointerDown={handleModePointerDown}
              onClick={(event) => handleModeSelect('infinite', event)}
              disabled={disabled || !form.enabled}
              className={[
                styles.modeButton,
                form.enabled && form.isInfinite ? styles.modeButtonActive : '',
              ].filter(Boolean).join(' ')}
            >
              <appIcons.templates.unlimited size={14} strokeWidth={2.1} />
              <span>Infinity</span>
            </Button>

            <Button
              variant={form.enabled && !form.isInfinite ? 'primary' : 'secondary'}
              size="compact"
              fullWidth
              data-no-press="true"
              onMouseDown={handleModePointerDown}
              onPointerDown={handleModePointerDown}
              onClick={(event) => handleModeSelect('custom', event)}
              disabled={disabled || !form.enabled}
              className={[
                styles.modeButton,
                form.enabled && !form.isInfinite ? styles.modeButtonActive : '',
              ].filter(Boolean).join(' ')}
            >
              <appIcons.controls.calendar size={14} strokeWidth={2.1} />
              <span>Custom</span>
            </Button>
          </div>
        </div>
      </ComposerSectionCard>

      <ComposerSectionCard icon={appIcons.controls.calendar} title="Schedule">

        <div className={styles.fieldBlock}>
          <label className={styles.fieldLabel}>Days of Week</label>
          <CompactDayOfWeekSelector
            options={RECURRING_DAY_OPTIONS}
            values={form.enabled ? form.daysOfWeek : []}
            onToggle={(value) => onFieldChange('toggleDay', value)}
            disabled={disabled || !form.enabled}
          />
        </div>

        <div className={styles.fieldsRow}>
          <SharedFieldBlock label="From" htmlFor="recurring-start-date" className={styles.fieldBlock} labelClassName={styles.fieldLabel}>
            <FormattedDateField
              value={form.startDate}
              onChange={(value) => onFieldChange('startDate', value)}
              min={startDateMin}
              ariaLabel="Select recurring start date"
              id="recurring-start-date"
              name="recurring-start-date"
              disabled={disabled || !form.enabled}
            />
          </SharedFieldBlock>

          <SharedFieldBlock label="To" htmlFor="recurring-end-date" className={styles.fieldBlock} labelClassName={styles.fieldLabel}>
            <FormattedDateField
              value={form.endDate}
              onChange={(value) => onFieldChange('endDate', value)}
              min={endDateMin}
              ariaLabel="Select recurring end date"
              id="recurring-end-date"
              name="recurring-end-date"
              placeholder=""
              disabled={disabled || !form.enabled || form.isInfinite}
            />
          </SharedFieldBlock>
        </div>
      </ComposerSectionCard>
    </div>
  );
}

function maxIsoDate(left, right) {
  return left > right ? left : right;
}
