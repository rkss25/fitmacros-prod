import BottomComposer from '../../../components/ui/BottomComposer';
import ComposerActionBar from '../../../components/ui/ComposerActionBar';
import ComposerSectionCard from '../../../components/ui/ComposerSectionCard';
import FormattedDateField from '../../../components/ui/FormattedDateField';
import {
  NumberEntryControl,
  ReadOnlyEntryControl,
  SelectEntryControl,
  SharedFieldBlock,
  TextEntryControl,
} from '../../../components/ui/SharedFormControls';
import { appIcons } from '../../../components/ui/appIcons';
import mealComposerStyles from '../../../components/ui/MealComposerForm.module.css';
import { formatValueWithUnit } from '../../../lib/utils/format';
import { activityOptions, goalOptions, sexOptions } from '../lib/profileOptions';
import { getGoalOptionLockState } from '../onboarding/utils';

export function ProfileWorkspaceComposer({
  open = false,
  infoForm,
  macroForm,
  derived,
  isBusy = false,
  onInfoFieldChange,
  onMacroFieldChange,
  onClose,
  onSave,
}) {
  const goalLockState = getGoalOptionLockState(infoForm);

  return (
    <BottomComposer
      open={open}
      onClose={onClose}
      title="Edit profile/targets"
      subtitle="Update your personal details and daily targets together."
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
              <SharedFieldBlock label="Name" htmlFor="profile-display-name">
                <TextEntryControl controlClassName={mealComposerStyles.control}
                  value={infoForm.displayName}
                  onChange={(event) => onInfoFieldChange('displayName', event.target.value)}
                  disabled={isBusy}
                  name="profile-display-name"
                  id="profile-display-name"
                />
              </SharedFieldBlock>

              <SharedFieldBlock label="Birth date" htmlFor="profile-birth-date">
                <FormattedDateField
                  label={null}
                  value={infoForm.dateOfBirth}
                  onChange={(value) => onInfoFieldChange('dateOfBirth', value)}
                  disabled={isBusy}
                  ariaLabel="Open birth date picker"
                  id="profile-birth-date"
                  name="profile-birth-date"
                  className={mealComposerStyles.control}
                />
              </SharedFieldBlock>
            </div>

            <div className={mealComposerStyles.twoColumn}>
              <SharedFieldBlock label="Gender" htmlFor="profile-gender">
                <SelectEntryControl controlClassName={mealComposerStyles.control}
                  value={infoForm.sex}
                  onChange={(event) => onInfoFieldChange('sex', event.target.value)}
                  disabled={isBusy}
                  name="profile-gender"
                  id="profile-gender"
                >
                  {sexOptions.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </SelectEntryControl>
              </SharedFieldBlock>

              <SharedFieldBlock label="Height" htmlFor="profile-height">
                <NumberEntryControl controlClassName={mealComposerStyles.control}
                  value={infoForm.heightCm}
                  onValueChange={(value) => onInfoFieldChange('heightCm', value)}
                  disabled={isBusy}
                  name="profile-height"
                  id="profile-height"
                  limitKey="heightCm"
                />
              </SharedFieldBlock>
            </div>

            <div className={mealComposerStyles.twoColumn}>
              <SharedFieldBlock label="Activity" htmlFor="profile-activity">
                <SelectEntryControl controlClassName={mealComposerStyles.control}
                  value={infoForm.activityLevel}
                  onChange={(event) => onInfoFieldChange('activityLevel', event.target.value)}
                  disabled={isBusy}
                  name="profile-activity"
                  id="profile-activity"
                >
                  {activityOptions.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </SelectEntryControl>
              </SharedFieldBlock>

              <SharedFieldBlock label="Current weight" htmlFor="profile-current-weight">
                <NumberEntryControl controlClassName={mealComposerStyles.control}
                  value={infoForm.currentWeightKg}
                  onValueChange={(value) => onInfoFieldChange('currentWeightKg', value)}
                  disabled={isBusy}
                  name="profile-current-weight"
                  id="profile-current-weight"
                  limitKey="weightKg"
                />
              </SharedFieldBlock>
            </div>

            <div className={mealComposerStyles.twoColumn}>
              <SharedFieldBlock label="BMR">
                <ReadOnlyEntryControl controlClassName={mealComposerStyles.control} value={derived.bmr ? formatValueWithUnit(derived.bmr, 'kcal') : ''} />
              </SharedFieldBlock>

              <SharedFieldBlock label="TDEE">
                <ReadOnlyEntryControl controlClassName={mealComposerStyles.control} value={derived.tdee ? formatValueWithUnit(derived.tdee, 'kcal') : ''} />
              </SharedFieldBlock>
            </div>
          </ComposerSectionCard>

          <ComposerSectionCard icon={appIcons.profile.target} title="Targets">
            <div className={mealComposerStyles.twoColumn}>
              <SharedFieldBlock label="Target weight" htmlFor="target-weight">
                <NumberEntryControl controlClassName={mealComposerStyles.control}
                  value={infoForm.targetWeightKg}
                  onValueChange={(value) => onInfoFieldChange('targetWeightKg', value)}
                  disabled={isBusy}
                  name="target-weight"
                  id="target-weight"
                  limitKey="weightKg"
                />
              </SharedFieldBlock>

              <SharedFieldBlock label="Goal" htmlFor="target-goal" helper={goalLockState.helper}>
                <SelectEntryControl controlClassName={mealComposerStyles.control}
                  value={infoForm.goal}
                  onChange={(event) => onInfoFieldChange('goal', event.target.value)}
                  disabled={isBusy}
                  name="target-goal"
                  id="target-goal"
                >
                  {goalOptions.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                      disabled={option.value !== goalLockState.expectedGoal}
                    >
                      {option.label}
                    </option>
                  ))}
                </SelectEntryControl>
              </SharedFieldBlock>
            </div>

            <div className={mealComposerStyles.twoColumn}>
              <SharedFieldBlock label="Protein" htmlFor="target-protein">
                <NumberEntryControl controlClassName={mealComposerStyles.control}
                  value={macroForm.proteinG}
                  onValueChange={(value) => onMacroFieldChange('proteinG', value)}
                  disabled={isBusy}
                  name="target-protein"
                  id="target-protein"
                  limitKey="targetProteinG"
                />
              </SharedFieldBlock>

              <SharedFieldBlock label="Carbs" htmlFor="target-carbs">
                <NumberEntryControl controlClassName={mealComposerStyles.control}
                  value={macroForm.carbsG}
                  onValueChange={(value) => onMacroFieldChange('carbsG', value)}
                  disabled={isBusy}
                  name="target-carbs"
                  id="target-carbs"
                  limitKey="targetCarbsG"
                />
              </SharedFieldBlock>
            </div>

            <div className={mealComposerStyles.twoColumn}>
              <SharedFieldBlock label="Fat" htmlFor="target-fat">
                <NumberEntryControl controlClassName={mealComposerStyles.control}
                  value={macroForm.fatG}
                  onValueChange={(value) => onMacroFieldChange('fatG', value)}
                  disabled={isBusy}
                  name="target-fat"
                  id="target-fat"
                  limitKey="targetFatG"
                />
              </SharedFieldBlock>

              <SharedFieldBlock label="Calories" htmlFor="target-calories">
                <NumberEntryControl controlClassName={mealComposerStyles.control}
                  value={macroForm.kcal}
                  onValueChange={(value) => onMacroFieldChange('kcal', value)}
                  disabled={isBusy}
                  name="target-calories"
                  id="target-calories"
                  limitKey="targetCalories"
                />
              </SharedFieldBlock>
            </div>
          </ComposerSectionCard>

          <ComposerSectionCard compact className={mealComposerStyles.metaSectionCard}>
            <div className={mealComposerStyles.metaLeftCell}>
              <span className={mealComposerStyles.recommendedText}>
                Recommended: {formatValueWithUnit(derived.recommendations.kcal, 'kcal')}
              </span>
            </div>
          </ComposerSectionCard>
        </div>
      </div>
    </BottomComposer>
  );
}
