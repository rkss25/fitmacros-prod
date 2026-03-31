import BottomComposer from '../../../components/ui/BottomComposer';
import ComposerActionBar from '../../../components/ui/ComposerActionBar';
import MacroSplitPreview from '../../../components/ui/MacroSplitPreview';
import {
  formFieldBlockStyle,
  formFieldLabelStyle,
  sharedTextEntryControlClassName,
  standardFormControlStyle,
} from '../../../components/ui/sharedFieldStyles';
import { typography } from '../../../styles/typography';
import { formatDisplayDate } from '../../../lib/utils/date';
import { formatValueWithUnit } from '../../../lib/utils/format';

function buildHistoryAdjustmentDraft() {
  return {
    proteinG: '',
    carbsG: '',
    fatG: '',
    kcal: '',
  };
}

function computeHistoryRecommendedCalories(form = {}) {
  const protein = Number(form.proteinG || 0);
  const carbs = Number(form.carbsG || 0);
  const fat = Number(form.fatG || 0);
  return protein * 4 + carbs * 4 + fat * 9;
}

function normalizeHistoryAdjustmentDraft(form = {}) {
  return {
    kcal: Number(form.kcal || 0),
    proteinG: Number(form.proteinG || 0),
    carbsG: Number(form.carbsG || 0),
    fatG: Number(form.fatG || 0),
  };
}

function formatHistoryDayHeaderDate(value) {
  return formatDisplayDate(value).replace(/ /g, '-');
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

function AdjustmentField({
  label,
  value,
  onChange,
  disabled,
  helperText = '',
}) {
  return (
    <div style={formFieldBlockStyle}>
      <label style={formFieldLabelStyle}>{label}</label>
      <input
        className={sharedTextEntryControlClassName}
        type="text"
        inputMode="decimal"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        style={adjustmentFieldControlStyle}
        disabled={disabled}
        placeholder="0"
      />
      {helperText ? (
        <div style={adjustmentFieldHelperTextStyle}>{helperText}</div>
      ) : null}
    </div>
  );
}

export default function HistoryAdjustmentForm({
  dayId,
  form,
  previewTotals,
  recommendedCalories,
  disabled = false,
  onFieldChange,
  onCancel,
  onSave,
  submitState = 'idle',
}) {
  const title = dayId
    ? `Adjustment (${formatHistoryDayHeaderDate(dayId)})`
    : 'Adjustment';

  return (
    <BottomComposer
      open={Boolean(dayId)}
      onClose={onCancel}
      title={title}
      subtitle="Enter what you actually had for this day. We'll add one adjustment for the difference."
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
      <div style={adjustmentFormGridStyle}>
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

      <div style={adjustmentPreviewCardStyle}>
        <div style={adjustmentPreviewLabelStyle}>Entry to add</div>
        <div style={adjustmentPreviewValueStyle}>
          {formatAdjustmentSummary(previewTotals)}
        </div>
      </div>

      <div style={adjustmentRecommendedRowStyle}>
        <span style={adjustmentRecommendedTextStyle}>Recommended: {recommendedCalories}kcal</span>
      </div>
    </BottomComposer>
  );
}

const adjustmentFormGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 'var(--space-2)',
};

const adjustmentFieldControlStyle = {
  ...standardFormControlStyle,
};

const adjustmentFieldHelperTextStyle = {
  ...typography.helperSoft,
  marginTop: 4,
  lineHeight: 'var(--line-height-snug)',
};

const adjustmentPreviewCardStyle = {
  padding: '9px 10px',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--divider)',
  background: 'var(--surface-alt)',
  display: 'grid',
  gap: 4,
};

const adjustmentPreviewLabelStyle = {
  ...typography.miniCardLabel,
};

const adjustmentPreviewValueStyle = {
  ...typography.helper,
  lineHeight: 'var(--line-height-body)',
  color: 'var(--text)',
};

const adjustmentRecommendedRowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  minHeight: 18,
};

const adjustmentRecommendedTextStyle = {
  ...typography.helperSoft,
  lineHeight: 'var(--line-height-body)',
};
