import { appIcons } from './appIcons';

import CheckboxField from './CheckboxField';
import ComposerActionBar from './ComposerActionBar';
import ComposerSectionCard from './ComposerSectionCard';
import ComposerFoodSummary from './ComposerFoodSummary';
import {
  NumberEntryControl,
  SelectEntryControl,
  SharedFieldBlock,
  TextareaEntryControl,
  TextEntryControl,
} from './SharedFormControls';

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
  namePlaceholder = '',
  saveTitle = 'Save',
  cancelTitle = 'Cancel',
  savingTitle = 'Saving…',
  successTitle = 'Saved',
  submitState = 'idle',
  description = '',
  showActionBar = true,
  showFoodIconPicker = true,
  onBeforeFoodImagePhotoAction,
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
          foodImage={form.foodImage || null}
          category={form.category}
          onFoodIconChange={(value) => onFieldChange('foodIconId', value)}
          onFoodImageChange={(image, optimizedImage) => {
            // Merge blob onto foodImage for atomic single-field persistence.
            // resolveFoodImageForSave checks foodImage.blob as a fallback so
            // both the two-field and single-field paths are resilient.
            const mergedImage = image
              ? { ...image, blob: optimizedImage?.blob || null }
              : null;
            onFieldChange('foodImage', mergedImage);
            onFieldChange('pendingFoodImage', optimizedImage || null);
            if (mergedImage) {
              onFieldChange('foodIconId', '');
            }
          }}
          disabled={disabled}
          showFoodIconPicker={showFoodIconPicker}
          onBeforeFoodImagePhotoAction={onBeforeFoodImagePhotoAction}
          macroSubtitle={`${recommendedCalories} kcal from entered macros`}
        />

        <ComposerSectionCard icon={appIcons.composer.foodSummary} title="Details">
          <SharedFieldBlock label="Name" htmlFor="meal-name">
            <TextEntryControl
              controlClassName={styles.control}
              value={form.name}
              onValueChange={(value) => onFieldChange('name', value)}
              limitKey="foodName"
              placeholder={namePlaceholder || undefined}
              disabled={disabled}
              name="meal-name"
              id="meal-name"
            />
          </SharedFieldBlock>

          <div className={styles.twoColumn}>
            <SharedFieldBlock label="Category" htmlFor="meal-category">
              <SelectEntryControl
                controlClassName={styles.control}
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
              </SelectEntryControl>
            </SharedFieldBlock>

            <SharedFieldBlock label="Servings" htmlFor="meal-servings">
              <NumberEntryControl
                controlClassName={styles.control}
                value={form[servingsFieldKey] ?? ''}
                onValueChange={(value) => onFieldChange(servingsFieldKey, value)}
                limitKey="mealServings"
                disabled={disabled}
                name="meal-servings"
                id="meal-servings"
              />
            </SharedFieldBlock>
          </div>

          <SharedFieldBlock label="Description" htmlFor="meal-description">
            <TextareaEntryControl
              controlClassName={`${styles.control} ${styles.descriptionControl}`}
              value={form.description || ''}
              onValueChange={(value) => onFieldChange('description', value)}
              limitKey="mealDescription"
              disabled={disabled}
              name="meal-description"
              id="meal-description"
              rows={1}
              autoResize
              minRows={1}
              maxRows={10}
            />
          </SharedFieldBlock>
        </ComposerSectionCard>

        <ComposerSectionCard icon={appIcons.composer.macroSplit} title="Macros">
          <div className={styles.twoColumn}>
            <MacroField
              label="Protein"
              fieldId="meal-protein"
              value={form.proteinG}
              limitKey="mealProteinG"
              disabled={disabled}
              onChange={(value) => onFieldChange('proteinG', value)}
            />

            <MacroField
              label="Carbs"
              fieldId="meal-carbs"
              value={form.carbsG}
              limitKey="mealCarbsG"
              disabled={disabled}
              onChange={(value) => onFieldChange('carbsG', value)}
            />
          </div>

          <div className={styles.twoColumn}>
            <MacroField
              label="Fat"
              fieldId="meal-fat"
              value={form.fatG}
              limitKey="mealFatG"
              disabled={disabled}
              onChange={(value) => onFieldChange('fatG', value)}
            />

            <MacroField
              label="Calories"
              fieldId="meal-calories"
              value={form.kcal}
              limitKey="mealCalories"
              disabled={disabled}
              onChange={(value) => onFieldChange('kcal', value)}
            />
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

function MacroField({ label, fieldId, value, limitKey, disabled, onChange }) {
  return (
    <SharedFieldBlock label={label} htmlFor={fieldId}>
      <NumberEntryControl
        controlClassName={styles.control}
        value={value}
        onValueChange={onChange}
        limitKey={limitKey}
        disabled={disabled}
        name={fieldId}
        id={fieldId}
      />
    </SharedFieldBlock>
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
