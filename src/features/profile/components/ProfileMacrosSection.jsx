import { formatValueWithUnit } from '../../../lib/utils/format';
import { ProfileActionBar, ProfileActionButton } from './ProfileActionBar';
import {
  ProfileFieldCard,
  ProfileMacroInput,
  ProfileReadOnlyControl,
  ProfileSectionCard,
  ProfileSubsectionCard,
  profileFormGridClassName,
  profileScreenSectionClassName,
} from './ProfileCommon';

import styles from './ProfileMacrosSection.module.css';

export default function ProfileMacrosSection({
  isOnboarding = false,
  editing = false,
  embedded = false,
  opposingEditLocked = false,
  infoForm,
  macroForm,
  derived,
  isBusy = false,
  onFieldChange,
  onUseRecommended,
  onStartEdit,
  onSave,
  onCancel,
}) {
  const actions = null;

  const content = (
    <>
      <ProfileSubsectionCard
        title="Reference metrics"
        description="Context behind the daily targets shown below."
      >
        <div className={profileFormGridClassName}>
          <ProfileFieldCard label="BMR">
            <ProfileReadOnlyControl
              value={derived.bmr ? formatValueWithUnit(derived.bmr, 'kcal') : ''}
            />
          </ProfileFieldCard>

          <ProfileFieldCard label="TDEE">
            <ProfileReadOnlyControl
              value={derived.tdee ? formatValueWithUnit(derived.tdee, 'kcal') : ''}
            />
          </ProfileFieldCard>

          <ProfileFieldCard label="Current weight (kg)">
            <ProfileReadOnlyControl
              value={
                infoForm.currentWeightKg
                  ? formatValueWithUnit(infoForm.currentWeightKg, 'kg')
                  : ''
              }
            />
          </ProfileFieldCard>

          <ProfileFieldCard label="Target weight (kg)">
            <ProfileReadOnlyControl
              value={
                infoForm.targetWeightKg
                  ? formatValueWithUnit(infoForm.targetWeightKg, 'kg')
                  : ''
              }
            />
          </ProfileFieldCard>
        </div>
      </ProfileSubsectionCard>

      <ProfileSubsectionCard
        title="Daily targets"
        description="These are the values you log against each day."
      >
        <div className={profileFormGridClassName}>
          <ProfileFieldCard label="Calories">
            <ProfileMacroInput
              value={macroForm.kcal}
              onChange={(value) => onFieldChange('kcal', value)}
              recommendationText={`Recommended: ${formatValueWithUnit(
                derived.recommendations.kcal,
                'kcal'
              )}`}
              disabled={!editing}
              limitKey="targetCalories"
            />
          </ProfileFieldCard>

          <ProfileFieldCard label="Protein (g)">
            <ProfileMacroInput
              value={macroForm.proteinG}
              onChange={(value) => onFieldChange('proteinG', value)}
              recommendationText={`Recommended: ${formatValueWithUnit(
                derived.recommendations.proteinG,
                'g'
              )}`}
              disabled={!editing}
              limitKey="targetProteinG"
            />
          </ProfileFieldCard>

          <ProfileFieldCard label="Carbs (g)">
            <ProfileMacroInput
              value={macroForm.carbsG}
              onChange={(value) => onFieldChange('carbsG', value)}
              recommendationText={`Recommended: ${formatValueWithUnit(
                derived.recommendations.carbsG,
                'g'
              )}`}
              disabled={!editing}
              limitKey="targetCarbsG"
            />
          </ProfileFieldCard>

          <ProfileFieldCard label="Fat (g)">
            <ProfileMacroInput
              value={macroForm.fatG}
              onChange={(value) => onFieldChange('fatG', value)}
              recommendationText={`Recommended: ${formatValueWithUnit(
                derived.recommendations.fatG,
                'g'
              )}`}
              disabled={!editing}
              limitKey="targetFatG"
            />
          </ProfileFieldCard>
        </div>
      </ProfileSubsectionCard>
    </>
  );

  if (embedded) {
    return (
      <section className={styles.embeddedSection}>
        <div className={styles.embeddedHeader}>
          <div className={styles.embeddedCopy}>
            <div className={styles.embeddedEyebrow}>Targets</div>
            <div className={styles.embeddedTitle}>Daily macro targets</div>
          </div>
          <div className={styles.embeddedActions}>
            <ProfileActionBar>
              <ProfileActionButton
                label="Recommended"
                onClick={editing ? onUseRecommended : undefined}
                disabled={!editing || isBusy}
              />
            </ProfileActionBar>
          </div>
        </div>

        {content}
      </section>
    );
  }

  return (
    <section className={profileScreenSectionClassName}>
      <ProfileSectionCard
        title="Daily macro targets"
        subtitle="References and targets used across the app."
        actions={actions}
      >
        {content}
      </ProfileSectionCard>
    </section>
  );
}
