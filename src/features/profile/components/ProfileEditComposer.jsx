import BottomComposer from '../../../components/ui/BottomComposer';
import Button from '../../../components/ui/Button';
import ComposerActionBar from '../../../components/ui/ComposerActionBar';
import ComposerSectionCard from '../../../components/ui/ComposerSectionCard';
import FormattedDateField from '../../../components/ui/FormattedDateField';
import {
  sharedSelectControlClassName,
  sharedTextEntryControlClassName,
} from '../../../components/ui/sharedFieldStyles';
import { appIcons } from '../../../components/ui/appIcons';
import mealComposerStyles from '../../../components/ui/MealComposerForm.module.css';
import { formatValueWithUnit } from '../../../lib/utils/format';
import { activityOptions, goalOptions, sexOptions } from '../lib/profileOptions';

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

function FieldBlock({ label, children }) {
  return (
    <div className={mealComposerStyles.fieldBlock}>
      <label className={mealComposerStyles.fieldLabel}>{label}</label>
      {children}
    </div>
  );
}

function TextControl({ className = '', ...props }) {
  return (
    <input
      {...props}
      className={joinClassNames(sharedTextEntryControlClassName, mealComposerStyles.control, className)}
    />
  );
}

function SelectControl({ className = '', children, ...props }) {
  return (
    <select
      {...props}
      className={joinClassNames(sharedSelectControlClassName, mealComposerStyles.control, className)}
    >
      {children}
    </select>
  );
}

function ReadOnlyControl({ value = '' }) {
  return (
    <input
      className={joinClassNames(sharedTextEntryControlClassName, mealComposerStyles.control)}
      value={value}
      readOnly
      aria-readonly="true"
    />
  );
}

export function ProfileWorkspaceComposer({
  open = false,
  infoForm,
  macroForm,
  derived,
  isBusy = false,
  onInfoFieldChange,
  onMacroFieldChange,
  onUseRecommended,
  onClose,
  onSave,
}) {
  return (
    <BottomComposer
      open={open}
      onClose={onClose}
      title="Edit profile"
      subtitle="Update your profile and daily targets together."
      width="460px"
      surface="card"
      showCloseButton={false}
      dismissOnBackdrop={false}
      initialFocusTarget="container"
      footer={(
        <ComposerActionBar
          onCancel={onClose}
          onConfirm={onSave}
          cancelTitle="Cancel"
          confirmTitle="Save changes"
          loadingTitle="Saving…"
          successTitle="Saved"
          disabled={isBusy}
          confirmState={isBusy ? 'loading' : 'idle'}
        />
      )}
    >
      <div className={mealComposerStyles.panel}>
        <div className={mealComposerStyles.fields}>
          <ComposerSectionCard icon={appIcons.profile.current} title="Profile">
            <div className={mealComposerStyles.twoColumn}>
              <FieldBlock label="Name">
                <TextControl
                  value={infoForm.displayName}
                  onChange={(event) => onInfoFieldChange('displayName', event.target.value)}
                  disabled={isBusy}
                  name="profile-display-name"
                  id="profile-display-name"
                />
              </FieldBlock>

              <FieldBlock label="Birth date">
                <FormattedDateField
                  label={null}
                  value={infoForm.dateOfBirth}
                  onChange={(value) => onInfoFieldChange('dateOfBirth', value)}
                  disabled={isBusy}
                  ariaLabel="Open birth date picker"
                  id="profile-birth-date"
                  name="profile-birth-date"
                />
              </FieldBlock>
            </div>

            <div className={mealComposerStyles.twoColumn}>
              <FieldBlock label="Gender">
                <SelectControl
                  value={infoForm.sex}
                  onChange={(event) => onInfoFieldChange('sex', event.target.value)}
                  disabled={isBusy}
                  name="profile-gender"
                  id="profile-gender"
                >
                  {sexOptions.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </SelectControl>
              </FieldBlock>

              <FieldBlock label="Height">
                <TextControl
                  type="number"
                  value={infoForm.heightCm}
                  onChange={(event) => onInfoFieldChange('heightCm', event.target.value)}
                  disabled={isBusy}
                  name="profile-height"
                  id="profile-height"
                />
              </FieldBlock>
            </div>

            <div className={mealComposerStyles.twoColumn}>
              <FieldBlock label="Activity">
                <SelectControl
                  value={infoForm.activityLevel}
                  onChange={(event) => onInfoFieldChange('activityLevel', event.target.value)}
                  disabled={isBusy}
                  name="profile-activity"
                  id="profile-activity"
                >
                  {activityOptions.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </SelectControl>
              </FieldBlock>

              <FieldBlock label="Current weight">
                <ReadOnlyControl value={infoForm.currentWeightKg ? formatValueWithUnit(infoForm.currentWeightKg, 'kg') : ''} />
              </FieldBlock>
            </div>

            <div className={mealComposerStyles.twoColumn}>
              <FieldBlock label="BMR">
                <ReadOnlyControl value={derived.bmr ? formatValueWithUnit(derived.bmr, 'kcal') : ''} />
              </FieldBlock>

              <FieldBlock label="TDEE">
                <ReadOnlyControl value={derived.tdee ? formatValueWithUnit(derived.tdee, 'kcal') : ''} />
              </FieldBlock>
            </div>
          </ComposerSectionCard>

          <ComposerSectionCard icon={appIcons.profile.target} title="Targets">
            <div className={mealComposerStyles.twoColumn}>
              <FieldBlock label="Current weight">
                <ReadOnlyControl value={infoForm.currentWeightKg ? formatValueWithUnit(infoForm.currentWeightKg, 'kg') : ''} />
              </FieldBlock>

              <FieldBlock label="Target weight">
                <TextControl
                  type="number"
                  value={infoForm.targetWeightKg}
                  onChange={(event) => onInfoFieldChange('targetWeightKg', event.target.value)}
                  disabled={isBusy}
                  name="target-weight"
                  id="target-weight"
                />
              </FieldBlock>
            </div>

            <div className={mealComposerStyles.twoColumn}>
              <FieldBlock label="Goal">
                <SelectControl
                  value={infoForm.goal}
                  onChange={(event) => onInfoFieldChange('goal', event.target.value)}
                  disabled={isBusy}
                  name="target-goal"
                  id="target-goal"
                >
                  {goalOptions.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </SelectControl>
              </FieldBlock>

              <FieldBlock label="TDEE">
                <ReadOnlyControl value={derived.tdee ? formatValueWithUnit(derived.tdee, 'kcal') : ''} />
              </FieldBlock>
            </div>

            <div className={mealComposerStyles.twoColumn}>
              <FieldBlock label="Calories">
                <TextControl
                  type="number"
                  value={macroForm.kcal}
                  onChange={(event) => onMacroFieldChange('kcal', event.target.value)}
                  disabled={isBusy}
                  name="target-calories"
                  id="target-calories"
                />
              </FieldBlock>

              <FieldBlock label="Protein">
                <TextControl
                  type="number"
                  value={macroForm.proteinG}
                  onChange={(event) => onMacroFieldChange('proteinG', event.target.value)}
                  disabled={isBusy}
                  name="target-protein"
                  id="target-protein"
                />
              </FieldBlock>
            </div>

            <div className={mealComposerStyles.twoColumn}>
              <FieldBlock label="Carbs">
                <TextControl
                  type="number"
                  value={macroForm.carbsG}
                  onChange={(event) => onMacroFieldChange('carbsG', event.target.value)}
                  disabled={isBusy}
                  name="target-carbs"
                  id="target-carbs"
                />
              </FieldBlock>

              <FieldBlock label="Fat">
                <TextControl
                  type="number"
                  value={macroForm.fatG}
                  onChange={(event) => onMacroFieldChange('fatG', event.target.value)}
                  disabled={isBusy}
                  name="target-fat"
                  id="target-fat"
                />
              </FieldBlock>
            </div>
          </ComposerSectionCard>

          <ComposerSectionCard compact className={mealComposerStyles.metaSectionCard}>
            <div className={mealComposerStyles.metaRowGrid}>
              <div className={mealComposerStyles.metaLeftCell}>
                <Button variant="secondary" compact onClick={onUseRecommended} disabled={isBusy}>Use recommended</Button>
              </div>
              <div className={mealComposerStyles.metaRightCell}>
                <span className={mealComposerStyles.recommendedText}>
                  Recommended: {formatValueWithUnit(derived.recommendations.kcal, 'kcal')}
                </span>
              </div>
            </div>
          </ComposerSectionCard>
        </div>
      </div>
    </BottomComposer>
  );
}
