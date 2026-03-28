import HelperTooltip, {
  PRODUCT_INLINE_HELPER_TOOLTIP_PROPS,
} from './HelperTooltip';
import ComposerActionBar from './ComposerActionBar';
import MacroSplitPreview from './MacroSplitPreview';
import { typography } from '../../styles/typography';
import {
  formFieldBlockStyle,
  formFieldLabelStyle,
  sharedSelectControlClassName,
  sharedTextEntryControlClassName,
  standardFormControlStyle,
} from './sharedFieldStyles';

export default function MealComposerForm({
  form,
  onFieldChange,
  categoryOptions = [],
  onCancel,
  onSave,
  disabled = false,
  recommendedCalories = 0,
  showSaveAsTemplate = false,
  saveAsTemplateChecked = false,
  onToggleSaveAsTemplate,
  saveAsTemplateDisabled = false,
  saveAsTemplateInfoText = '',
  showLogNow = false,
  logNowChecked = false,
  onToggleLogNow,
  logNowDisabled = false,
  logNowInfoText = '',
  namePlaceholder = 'e.g. Chicken rice bowl',
  saveTitle = 'Save',
  cancelTitle = 'Cancel',
  savingTitle = 'Saving…',
  successTitle = 'Saved',
  submitState = 'idle',
  description = '',
  showActionBar = true,
  showRecommendedCaloriesHintBelowCalories = false,
}) {
  const servingsFieldKey = Object.prototype.hasOwnProperty.call(form, 'servings')
    ? 'servings'
    : 'defaultServings';

  return (
    <div style={panelStyle}>
      <div style={fieldsStyle}>
        {description ? <p style={descriptionTextStyle}>{description}</p> : null}

        <FieldBlock label="Name">
          <input
            className={sharedTextEntryControlClassName}
            value={form.name}
            onChange={(event) => onFieldChange('name', event.target.value)}
            style={controlStyle}
            placeholder={namePlaceholder}
            disabled={disabled}
            name="meal-name"
            id="meal-name"
          />
        </FieldBlock>

        <div style={twoColumnStyle}>
          <FieldBlock label="Category">
            <select
              className={sharedSelectControlClassName}
              value={form.category}
              onChange={(event) => onFieldChange('category', event.target.value)}
              style={controlStyle}
              disabled={disabled}
              name="meal-category"
              id="meal-category"
            >
              {categoryOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </FieldBlock>

          <FieldBlock label="Servings">
            <input
              className={sharedTextEntryControlClassName}
              type="number"
              value={form[servingsFieldKey] ?? ''}
              onChange={(event) => onFieldChange(servingsFieldKey, event.target.value)}
              style={controlStyle}
              disabled={disabled}
              name="meal-servings"
              id="meal-servings"
            />
          </FieldBlock>
        </div>

        <div style={twoColumnStyle}>
          <FieldBlock label="Protein">
            <input
              className={sharedTextEntryControlClassName}
              type="number"
              value={form.proteinG}
              onChange={(event) => onFieldChange('proteinG', event.target.value)}
              style={controlStyle}
              disabled={disabled}
              name="meal-protein"
              id="meal-protein"
            />
          </FieldBlock>

          <FieldBlock label="Carbs">
            <input
              className={sharedTextEntryControlClassName}
              type="number"
              value={form.carbsG}
              onChange={(event) => onFieldChange('carbsG', event.target.value)}
              style={controlStyle}
              disabled={disabled}
              name="meal-carbs"
              id="meal-carbs"
            />
          </FieldBlock>
        </div>

        <div style={twoColumnStyle}>
          <FieldBlock label="Fat">
            <input
              className={sharedTextEntryControlClassName}
              type="number"
              value={form.fatG}
              onChange={(event) => onFieldChange('fatG', event.target.value)}
              style={controlStyle}
              disabled={disabled}
              name="meal-fat"
              id="meal-fat"
            />
          </FieldBlock>

          <FieldBlock
            label="Calories"
            helperText={
              showRecommendedCaloriesHintBelowCalories
                ? `Recommended: ${recommendedCalories}kcal`
                : ''
            }
          >
            <input
              className={sharedTextEntryControlClassName}
              type="number"
              value={form.kcal}
              onChange={(event) => onFieldChange('kcal', event.target.value)}
              style={controlStyle}
              disabled={disabled}
              name="meal-calories"
              id="meal-calories"
            />
          </FieldBlock>
        </div>

        <MacroSplitPreview
          form={form}
          title="Macro split"
          subtitle={`${recommendedCalories} kcal from entered macros`}
        />

        <div style={metaRowGridStyle}>
          <div style={metaLeftCellStyle}>
            {showSaveAsTemplate ? (
              <ToggleWithTooltip
                label="Save as template"
                inputId="meal-save-as-template"
                checked={saveAsTemplateChecked}
                disabled={disabled || saveAsTemplateDisabled}
                onChange={(checked) => onToggleSaveAsTemplate?.(checked)}
                infoText={saveAsTemplateInfoText}
                infoAriaLabel="Explain template saving limits"
              />
            ) : null}

            {!showSaveAsTemplate && showLogNow ? (
              <ToggleWithTooltip
                label="Log this now"
                inputId="meal-log-now"
                checked={logNowChecked}
                disabled={disabled || logNowDisabled}
                onChange={(checked) => onToggleLogNow?.(checked)}
                infoText={logNowInfoText}
                infoAriaLabel="Explain log this now"
              />
            ) : null}
          </div>

          {!showRecommendedCaloriesHintBelowCalories ? (
            <div style={metaRightCellStyle}>
              <span style={recommendedTextStyle}>Recommended: {recommendedCalories}kcal</span>
            </div>
          ) : null}
        </div>
      </div>

      {showActionBar ? (
        <ComposerActionBar
          onCancel={onCancel}
          onConfirm={onSave}
          cancelTitle={cancelTitle}
          confirmTitle={saveTitle}
          loadingTitle={savingTitle}
          successTitle={successTitle}
          disabled={disabled}
          confirmState={submitState}
        />
      ) : null}
    </div>
  );
}

function FieldBlock({ label, children, helperText = '' }) {
  return (
    <div style={fieldBlockStyle}>
      <label style={fieldLabelStyle}>{label}</label>
      {children}
      {helperText ? <div style={fieldHelperTextStyle}>{helperText}</div> : null}
    </div>
  );
}

function ToggleWithTooltip({ label, inputId, checked, disabled, onChange, infoText, infoAriaLabel }) {
  return (
    <div style={toggleRowStyle}>
      <label htmlFor={inputId} style={toggleLabelStyle}>
        <input
          id={inputId}
          name={inputId}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(event) => onChange?.(event.target.checked)}
        />
        <span>{label}</span>
      </label>
      {infoText ? (
        <span style={toggleInfoWrapStyle}>
          <HelperTooltip
            text={infoText}
            ariaLabel={infoAriaLabel}
            {...PRODUCT_INLINE_HELPER_TOOLTIP_PROPS}
            align="left"
            maxWidth={210}
          />
        </span>
      ) : null}
    </div>
  );
}

const panelStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

const fieldsStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

const twoColumnStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 'var(--space-2)',
};

const metaRowGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 'var(--space-2)',
  alignItems: 'center',
  minHeight: 18,
};

const metaLeftCellStyle = {
  display: 'flex',
  alignItems: 'center',
  minWidth: 0,
};

const metaRightCellStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  minWidth: 0,
};

const fieldBlockStyle = formFieldBlockStyle;
const fieldLabelStyle = formFieldLabelStyle;

const controlStyle = {
  ...standardFormControlStyle,
};

const fieldHelperTextStyle = {
  ...typography.helperSoft,
  marginTop: 4,
  lineHeight: 'var(--line-height-snug)',
};

const toggleRowStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 7,
  flexWrap: 'wrap',
};

const toggleLabelStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 7,
  ...typography.helper,
};

const toggleInfoWrapStyle = {
  display: 'inline-flex',
  alignItems: 'center',
};

const recommendedTextStyle = {
  ...typography.helperSoft,
  lineHeight: 'var(--line-height-body)',
};

const descriptionTextStyle = {
  margin: 0,
  ...typography.helperSoft,
  lineHeight: 'var(--line-height-body)',
};
