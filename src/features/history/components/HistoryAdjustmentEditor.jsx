import BottomComposer from '../../../components/ui/BottomComposer';
import ComposerActionBar from '../../../components/ui/ComposerActionBar';
import MacroSplitPreview from '../../../components/ui/MacroSplitPreview';
import FormField, { controlClassName } from '../../../components/ui/FormField';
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
  const formattedDate = dayId ? formatDateRangeDisplay(dayId) : '';

  return (
    <BottomComposer
      open={Boolean(dayId)}
      onClose={onCancel}
      title={formattedDate ? `Adjustment (${formattedDate})` : 'Adjustment'}
      subtitle="Select a day in this range, then enter what you actually had."
      width="460px"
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
      <div className={styles.composerFields}>
        <FormField label="Adjustment day" helper={loading ? 'Loading this day…' : 'Only days inside the selected range are available.'}>
          <select
            className={[controlClassName, styles.control].filter(Boolean).join(' ')}
            value={dayId}
            onChange={(event) => onDateChange?.(event.target.value)}
            disabled={disabled || loading || dayOptions.length === 0}
          >
            {dayOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {formatDateRangeDisplay(option.value)}
              </option>
            ))}
          </select>
        </FormField>

        <div className={styles.formGrid}>
          <AdjustmentField
            label="Protein"
            value={form.proteinG}
            onChange={(value) => onFieldChange('proteinG', value)}
            disabled={disabled}
          />
          <AdjustmentField
            label="Carbs"
            value={form.carbsG}
            onChange={(value) => onFieldChange('carbsG', value)}
            disabled={disabled}
          />
          <AdjustmentField
            label="Fat"
            value={form.fatG}
            onChange={(value) => onFieldChange('fatG', value)}
            disabled={disabled}
          />
          <AdjustmentField
            label="Calories"
            value={form.kcal}
            onChange={(value) => onFieldChange('kcal', value)}
            disabled={disabled}
          />
        </div>

        <MacroSplitPreview
          form={form}
          title="Macro split"
          subtitle="Based on entered macros"
        />

        <div className={styles.previewCard}>
          <div className={styles.previewLabel}>Entry to add</div>
          <div className={styles.previewValue}>
            {formatAdjustmentSummary(previewTotals)}
          </div>
        </div>

        <div className={styles.metaRow}>
          <span className={styles.recommendedText}>
            {loading ? 'Loading day entries…' : `Recommended: ${recommendedCalories}kcal`}
          </span>
        </div>
      </div>
    </BottomComposer>
  );
}

function AdjustmentField({
  label,
  value,
  onChange,
  disabled,
  helperText = '',
}) {
  return (
    <FormField label={label} helper={helperText}>
      <input
        className={[controlClassName, styles.control].filter(Boolean).join(' ')}
        type="text"
        inputMode="decimal"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        placeholder="0"
      />
    </FormField>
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

// FILE: /src/features/history/components/HistoryAdjustmentEditor.jsx
