import { getInputLimitAttributes, limitNumericInput, limitTextInput } from '../../lib/forms/inputBounds';
import { appIcons } from './appIcons';

import CheckboxField from './CheckboxField';
import ComposerActionBar from './ComposerActionBar';
import ComposerSectionCard from './ComposerSectionCard';
import ComposerFoodSummary from './ComposerFoodSummary';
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
  showLogNow = false,
  logNowChecked = false,
  onToggleLogNow,
  logNowDisabled = false,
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

        <ComposerFoodSummary
          form={form}
          kcal={Number(form.kcal || recommendedCalories || 0)}
          foodIconId={form.foodIconId || ''}
          category={form.category}
          onFoodIconChange={(value) => onFieldChange('foodIconId', value)}
          disabled={disabled}
          showFoodIconPicker={showFoodIconPicker}
          macroSubtitle={`${recommendedCalories} kcal from entered macros`}
        />

        <ComposerSectionCard icon={appIcons.composer.foodSummary} title="Details">

          <FieldBlock label="Name">
            <input
              className={[sharedTextEntryControlClassName, styles.control].filter(Boolean).join(' ')}
              value={form.name}
              onChange={(event) => onFieldChange('name', limitTextInput(event.target.value, 'foodName'))}
              {...getInputLimitAttributes('foodName')}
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
                onChange={(event) => onFieldChange(servingsFieldKey, limitNumericInput(event.target.value, 'mealServings'))}
                {...getInputLimitAttributes('mealServings')}
                disabled={disabled}
                name="meal-servings"
                id="meal-servings"
              />
            </FieldBlock>
          </div>
        </ComposerSectionCard>

        <ComposerSectionCard icon={appIcons.composer.macroSplit} title="Macros">

          <div className={styles.twoColumn}>
            <FieldBlock label="Protein">
              <input
                className={[sharedTextEntryControlClassName, styles.control].filter(Boolean).join(' ')}
                type="number"
                value={form.proteinG}
                onChange={(event) => onFieldChange('proteinG', limitNumericInput(event.target.value, 'mealProteinG'))}
                {...getInputLimitAttributes('mealProteinG')}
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
                onChange={(event) => onFieldChange('carbsG', limitNumericInput(event.target.value, 'mealCarbsG'))}
                {...getInputLimitAttributes('mealCarbsG')}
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
                onChange={(event) => onFieldChange('fatG', limitNumericInput(event.target.value, 'mealFatG'))}
                {...getInputLimitAttributes('mealFatG')}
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
                onChange={(event) => onFieldChange('kcal', limitNumericInput(event.target.value, 'mealCalories'))}
                {...getInputLimitAttributes('mealCalories')}
                disabled={disabled}
                name="meal-calories"
                id="meal-calories"
              />
            </FieldBlock>
          </div>
        </ComposerSectionCard>

        <ComposerSectionCard compact className={styles.metaSectionCard}>
          <div className={styles.metaRowGrid}>
            <div className={styles.metaLeftCell}>
              {showSaveAsTemplate ? (
                <ToggleWithTooltip
                  label="Save as template"
                  inputId="meal-save-as-template"
                  checked={saveAsTemplateChecked}
                  disabled={disabled || saveAsTemplateDisabled}
                  onChange={(checked) => onToggleSaveAsTemplate?.(checked)}
                />
              ) : null}

              {!showSaveAsTemplate && showLogNow ? (
                <ToggleWithTooltip
                  label="Log this now"
                  inputId="meal-log-now"
                  checked={logNowChecked}
                  disabled={disabled || logNowDisabled}
                  onChange={(checked) => onToggleLogNow?.(checked)}
                />
              ) : null}
            </div>

            <div className={styles.metaRightCell}>
              <span className={styles.recommendedText}>Recommended: {recommendedCalories}kcal</span>
            </div>
          </div>
        </ComposerSectionCard>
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

function ToggleWithTooltip({ label, inputId, checked, disabled, onChange }) {
  return (
    <div className={styles.toggleRow}>
      <CheckboxField
        id={inputId}
        name={inputId}
        label={label}
        checked={checked}
        disabled={disabled}
        onChange={onChange}
      />
    </div>
  );
}
