import BottomComposer from '../../../components/ui/BottomComposer';
import ComposerActionBar from '../../../components/ui/ComposerActionBar';
import MacroSplitPreview from '../../../components/ui/MacroSplitPreview';
import { appIcons } from '../../../components/ui/appIcons';
import {
  sharedSelectControlClassName,
  sharedTextEntryControlClassName,
} from '../../../components/ui/sharedFieldStyles';
import styles from './HistoryAdjustmentEditor.module.css';
import { formatDateRangeDisplay } from '../../../lib/utils/dateRange';
import { formatValueWithUnit } from '../../../lib/utils/format';

export default function HistoryAdjustmentEditor({
  dayId,
  form,
  previewTotals,
  recommendedCalories,
  dayOptions = [],
  loading = false,
  disabled = false,
  onDateChange,
  onFieldChange,
  onCancel,
  onSave,
  submitState = 'idle',
}) {
  const macroPreviewCalories = Number(form.kcal || recommendedCalories || 0);
  const DropdownIcon = appIcons.controls.expand;

  return (
    <BottomComposer
      open={Boolean(dayId)}
      onClose={onCancel}
      title="Adjustment"
      subtitle="Select a day in this range, then enter what you actually had."
      width="460px"
      surface="card"
      showCloseButton={false}
      initialFocusTarget="container"
      footer={
        <ComposerActionBar
          onCancel={onCancel}
          onConfirm={onSave}
          cancelTitle="Cancel"
          confirmTitle="Apply adjustment"
          loadingTitle="Saving…"
          successTitle="Saved"
          disabled={disabled}
          confirmState={submitState}
        />
      }
    >
      <div className={styles.panel}>
        <div className={styles.fields}>
          <div className={styles.sectionCard}>
            <SectionHeader icon={appIcons.controls.calendar} title="Logged Day" />

            <div className={styles.fieldBlock}>
              <p className={styles.fieldInstruction}>
                {loading ? 'Loading this day…' : 'Only days inside the selected range are available.'}
              </p>
              <div className={styles.selectWrap}>
                <select
                  className={[sharedSelectControlClassName, styles.control, styles.selectControl].filter(Boolean).join(' ')}
                  value={dayId}
                  onChange={(event) => onDateChange?.(event.target.value)}
                  disabled={disabled || loading || dayOptions.length === 0}
                  name="history-adjustment-day"
                  id="history-adjustment-day"
                  aria-label="Adjustment logged day"
                >
                  {dayOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {formatDateRangeDisplay(option.value)}
                    </option>
                  ))}
                </select>
                <DropdownIcon
                  className={styles.selectIcon}
                  size={16}
                  strokeWidth={2.25}
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>

          <div className={styles.sectionCard}>
            <SectionHeader icon={appIcons.composer.macroSplit} title="Macros" />
            <p className={styles.sectionDescription}>
              Enter the totals you actually had for the selected day. fitmacros compares them with your recommended target and creates one adjustment entry.
            </p>

            <div className={styles.twoColumn}>
              <AdjustmentField
                label="Protein"
                fieldName="history-adjustment-protein"
                value={form.proteinG}
                onChange={(value) => onFieldChange('proteinG', value)}
                disabled={disabled}
              />
              <AdjustmentField
                label="Carbs"
                fieldName="history-adjustment-carbs"
                value={form.carbsG}
                onChange={(value) => onFieldChange('carbsG', value)}
                disabled={disabled}
              />
            </div>

            <div className={styles.twoColumn}>
              <AdjustmentField
                label="Fat"
                fieldName="history-adjustment-fat"
                value={form.fatG}
                onChange={(value) => onFieldChange('fatG', value)}
                disabled={disabled}
              />
              <AdjustmentField
                label="Calories"
                fieldName="history-adjustment-calories"
                value={form.kcal}
                onChange={(value) => onFieldChange('kcal', value)}
                disabled={disabled}
              />
            </div>

            <span className={styles.recommendedText}>
              {loading ? 'Recommended kcal: loading…' : `Recommended kcal: ${recommendedCalories}`}
            </span>

            <div className={styles.macroPreviewWrap}>
              <MacroSplitPreview
                form={form}
                variant="details"
                kcal={macroPreviewCalories}
              />
            </div>
          </div>

          <div className={[styles.sectionCard, styles.adjustmentSectionCard].join(' ')}>
            <SectionHeader icon={appIcons.composer.foodSummary} title="Adjustment Entry" />
            <div className={styles.previewCard}>
              <p className={styles.previewDescription}>
                This is the difference fitmacros will add to the selected day.
              </p>
              <div className={styles.previewValue}>
                {formatAdjustmentSummary(previewTotals)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </BottomComposer>
  );
}

function SectionHeader({ icon: Icon, title }) {
  return (
    <div className={styles.sectionHeader}>
      <div className={styles.sectionTitleWrap}>
        <Icon size={15} strokeWidth={2.2} />
        <span>{title}</span>
      </div>
    </div>
  );
}

function FieldBlock({ label, fieldId, helper = '', children }) {
  return (
    <div className={styles.fieldBlock}>
      <label className={styles.fieldLabel} htmlFor={fieldId}>{label}</label>
      {children}
      {helper ? <p className={styles.helperText}>{helper}</p> : null}
    </div>
  );
}

function AdjustmentField({
  label,
  fieldName,
  value,
  onChange,
  disabled,
}) {
  return (
    <FieldBlock label={label} fieldId={fieldName}>
      <input
        className={[sharedTextEntryControlClassName, styles.control].filter(Boolean).join(' ')}
        type="number"
        inputMode="decimal"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        placeholder="0"
        name={fieldName}
        id={fieldName}
      />
    </FieldBlock>
  );
}

function formatSignedMacroDelta(value, unitSuffix = 'g') {
  const numericValue = Number(value || 0);
  const sign = numericValue > 0 ? '+' : numericValue < 0 ? '-' : '±';
  const absoluteValue = formatValueWithUnit(Math.abs(numericValue), unitSuffix);
  return `${sign}${absoluteValue}`;
}

function formatAdjustmentSummary(totals = {}) {
  return [
    `${formatSignedMacroDelta(totals.proteinG)} P`,
    `${formatSignedMacroDelta(totals.carbsG)} C`,
    `${formatSignedMacroDelta(totals.fatG)} F`,
    `${formatSignedMacroDelta(totals.kcal, 'kcal')}`,
  ].join(' ');
}
