import HelperTooltip from './HelperTooltip';
import { PRODUCT_INLINE_HELPER_TOOLTIP_PROPS } from './helperTooltipConfig';
import ComposerActionBar from './ComposerActionBar';
import MacroSplitPreview from './MacroSplitPreview';
import FoodIconPickerField from './FoodIconPickerField';
import {
  sharedSelectControlClassName,
  sharedTextEntryControlClassName,
} from './sharedFieldStyles';

import styles from './MealComposerForm.module.css';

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
  showFoodIconPicker = true,
}) {
  const servingsFieldKey = Object.prototype.hasOwnProperty.call(form, 'servings')
    ? 'servings'
    : 'defaultServings';

  return (
    <div className={styles.panel}>
      <div className={styles.fields}>
        {description ? <p className={styles.descriptionText}>{description}</p> : null}

        <div className={styles.identitySummaryRow}>
          {showFoodIconPicker ? (
            <FoodIconPickerField
              value={form.foodIconId || ''}
              category={form.category}
              onChange={(value) => onFieldChange('foodIconId', value)}
              disabled={disabled}
            />
          ) : null}

          <MacroSplitPreview
            form={form}
            title="Macro Split"
            subtitle={`${recommendedCalories} kcal from entered macros`}
            variant="details"
            kcal={Number(form.kcal || recommendedCalories || 0)}
          />
        </div>

        <FieldBlock label="Name">
          <input
            className={[sharedTextEntryControlClassName, styles.control].filter(Boolean).join(' ')}
            value={form.name}
            onChange={(event) => onFieldChange('name', event.target.value)}
            placeholder={namePlaceholder}
            disabled={disabled}
            name="meal-name"
            id="meal-name"
          />
        </FieldBlock>

        <div className={styles.twoColumn}>
          <FieldBlock label="Category">
            <select
              className={[sharedSelectControlClassName, styles.control].filter(Boolean).join(' ')}
              value={form.category}
              onChange={(event) => onFieldChange('category', event.target.value)}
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
              className={[sharedTextEntryControlClassName, styles.control].filter(Boolean).join(' ')}
              type="number"
              value={form[servingsFieldKey] ?? ''}
              onChange={(event) => onFieldChange(servingsFieldKey, event.target.value)}
              disabled={disabled}
              name="meal-servings"
              id="meal-servings"
            />
          </FieldBlock>
        </div>

        <div className={styles.twoColumn}>
          <FieldBlock label="Protein">
            <input
              className={[sharedTextEntryControlClassName, styles.control].filter(Boolean).join(' ')}
              type="number"
              value={form.proteinG}
              onChange={(event) => onFieldChange('proteinG', event.target.value)}
              disabled={disabled}
              name="meal-protein"
              id="meal-protein"
            />
          </FieldBlock>

          <FieldBlock label="Carbs">
            <input
              className={[sharedTextEntryControlClassName, styles.control].filter(Boolean).join(' ')}
              type="number"
              value={form.carbsG}
              onChange={(event) => onFieldChange('carbsG', event.target.value)}
              disabled={disabled}
              name="meal-carbs"
              id="meal-carbs"
            />
          </FieldBlock>
        </div>

        <div className={styles.twoColumn}>
          <FieldBlock label="Fat">
            <input
              className={[sharedTextEntryControlClassName, styles.control].filter(Boolean).join(' ')}
              type="number"
              value={form.fatG}
              onChange={(event) => onFieldChange('fatG', event.target.value)}
              disabled={disabled}
              name="meal-fat"
              id="meal-fat"
            />
          </FieldBlock>

          <FieldBlock label="Calories">
            <input
              className={[sharedTextEntryControlClassName, styles.control].filter(Boolean).join(' ')}
              type="number"
              value={form.kcal}
              onChange={(event) => onFieldChange('kcal', event.target.value)}
              disabled={disabled}
              name="meal-calories"
              id="meal-calories"
            />
          </FieldBlock>
        </div>


        <div className={styles.metaRowGrid}>
          <div className={styles.metaLeftCell}>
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

          <div className={styles.metaRightCell}>
            <span className={styles.recommendedText}>Recommended: {recommendedCalories}kcal</span>
          </div>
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

function FieldBlock({ label, children }) {
  return (
    <div className={styles.fieldBlock}>
      <label className={styles.fieldLabel}>{label}</label>
      {children}
    </div>
  );
}

function ToggleWithTooltip({ label, inputId, checked, disabled, onChange, infoText, infoAriaLabel }) {
  return (
    <div className={styles.toggleRow}>
      <label htmlFor={inputId} className={styles.toggleLabel}>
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
        <span className={styles.toggleInfoWrap}>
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
