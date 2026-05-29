import BottomComposer from '../../../components/ui/BottomComposer';
import Button from '../../../components/ui/Button';
import ComposerActionBar from '../../../components/ui/ComposerActionBar';
import ComposerSectionCard from '../../../components/ui/ComposerSectionCard';
import { appIcons } from '../../../components/ui/appIcons';
import { formatValueWithUnit } from '../../../lib/utils/format';
import {
  ProfileControl,
  ProfileDateControl,
  ProfileFieldCard,
  ProfileMacroInput,
  ProfileReadOnlyControl,
  profileFormGridClassName,
} from './ProfileCommon';
import { activityOptions, goalOptions, sexOptions } from '../lib/profileOptions';

export function ProfileInfoComposer({
  open = false,
  infoForm,
  derived,
  isBusy = false,
  onFieldChange,
  onClose,
  onSave,
}) {
  return (
    <BottomComposer
      open={open}
      onClose={onClose}
      title="Edit profile"
      subtitle="Update the personal details used for your references."
      width="460px"
      surface="card"
      headerAlign="center"
      showCloseButton={false}
      closeOnBackdrop={false}
      initialFocusTarget="container"
      footer={(
        <ComposerActionBar
          onCancel={onClose}
          onConfirm={onSave}
          cancelTitle="Cancel"
          confirmTitle="Save profile"
          loadingTitle="Saving…"
          successTitle="Saved"
          disabled={isBusy}
          confirmState={isBusy ? 'loading' : 'idle'}
        />
      )}
    >
      <ComposerSectionCard icon={appIcons.profile.current} title="Profile">
        <div className={profileFormGridClassName}>
          <ProfileFieldCard label="Name">
            <ProfileControl
              type="text"
              value={infoForm.displayName || ''}
              onChange={(event) => onFieldChange('displayName', event.target.value)}
              disabled={isBusy}
            />
          </ProfileFieldCard>

          <ProfileFieldCard label="Birth date">
            <ProfileDateControl
              value={infoForm.dateOfBirth}
              onChange={(value) => onFieldChange('dateOfBirth', value)}
              disabled={isBusy}
            />
          </ProfileFieldCard>

          <ProfileFieldCard label="Gender">
            <ProfileControl
              as="select"
              value={infoForm.sex}
              onChange={(event) => onFieldChange('sex', event.target.value)}
              disabled={isBusy}
            >
              {sexOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </ProfileControl>
          </ProfileFieldCard>

          <ProfileFieldCard label="Height (cm)">
            <ProfileControl
              type="number"
              value={infoForm.heightCm}
              onChange={(event) => onFieldChange('heightCm', event.target.value)}
              disabled={isBusy}
            />
          </ProfileFieldCard>

          <ProfileFieldCard label="Activity">
            <ProfileControl
              as="select"
              value={infoForm.activityLevel}
              onChange={(event) => onFieldChange('activityLevel', event.target.value)}
              disabled={isBusy}
            >
              {activityOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </ProfileControl>
          </ProfileFieldCard>
        </div>
      </ComposerSectionCard>

      <ComposerSectionCard icon={appIcons.profile.bmr} title="References" compact>
        <div className={profileFormGridClassName}>
          <ProfileFieldCard label="Current weight">
            <ProfileReadOnlyControl value={infoForm.currentWeightKg ? formatValueWithUnit(infoForm.currentWeightKg, 'kg') : ''} />
          </ProfileFieldCard>
          <ProfileFieldCard label="Age">
            <ProfileReadOnlyControl value={derived.age ? String(derived.age) : ''} />
          </ProfileFieldCard>
          <ProfileFieldCard label="BMR">
            <ProfileReadOnlyControl value={derived.bmr ? formatValueWithUnit(derived.bmr, 'kcal') : ''} />
          </ProfileFieldCard>
          <ProfileFieldCard label="TDEE">
            <ProfileReadOnlyControl value={derived.tdee ? formatValueWithUnit(derived.tdee, 'kcal') : ''} />
          </ProfileFieldCard>
        </div>
      </ComposerSectionCard>
    </BottomComposer>
  );
}

export function ProfileTargetsComposer({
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
      title="Edit targets"
      subtitle="Update your goal and daily targets."
      width="460px"
      surface="card"
      headerAlign="center"
      showCloseButton={false}
      closeOnBackdrop={false}
      initialFocusTarget="container"
      footer={(
        <ComposerActionBar
          onCancel={onClose}
          onConfirm={onSave}
          cancelTitle="Cancel"
          confirmTitle="Save targets"
          loadingTitle="Saving…"
          successTitle="Saved"
          disabled={isBusy}
          confirmState={isBusy ? 'loading' : 'idle'}
        />
      )}
    >
      <ComposerSectionCard icon={appIcons.profile.target} title="Target details">
        <div className={profileFormGridClassName}>
          <ProfileFieldCard label="Current weight">
            <ProfileReadOnlyControl value={infoForm.currentWeightKg ? formatValueWithUnit(infoForm.currentWeightKg, 'kg') : ''} />
          </ProfileFieldCard>

          <ProfileFieldCard label="Target weight (kg)">
            <ProfileControl
              type="number"
              value={infoForm.targetWeightKg}
              onChange={(event) => onInfoFieldChange('targetWeightKg', event.target.value)}
              disabled={isBusy}
            />
          </ProfileFieldCard>

          <ProfileFieldCard label="Goal">
            <ProfileControl
              as="select"
              value={infoForm.goal}
              onChange={(event) => onInfoFieldChange('goal', event.target.value)}
              disabled={isBusy}
            >
              {goalOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </ProfileControl>
          </ProfileFieldCard>

          <ProfileFieldCard label="TDEE">
            <ProfileReadOnlyControl value={derived.tdee ? formatValueWithUnit(derived.tdee, 'kcal') : ''} />
          </ProfileFieldCard>
        </div>
      </ComposerSectionCard>

      <ComposerSectionCard icon={appIcons.composer.macroSplit} title="Daily targets">
        <div className={profileFormGridClassName}>
          <ProfileFieldCard label="Calories">
            <ProfileMacroInput
              value={macroForm.kcal}
              onChange={(value) => onMacroFieldChange('kcal', value)}
              recommendationText={`Recommended: ${formatValueWithUnit(derived.recommendations.kcal, 'kcal')}`}
              disabled={isBusy}
            />
          </ProfileFieldCard>

          <ProfileFieldCard label="Protein (g)">
            <ProfileMacroInput
              value={macroForm.proteinG}
              onChange={(value) => onMacroFieldChange('proteinG', value)}
              recommendationText={`Recommended: ${formatValueWithUnit(derived.recommendations.proteinG, 'g')}`}
              disabled={isBusy}
            />
          </ProfileFieldCard>

          <ProfileFieldCard label="Carbs (g)">
            <ProfileMacroInput
              value={macroForm.carbsG}
              onChange={(value) => onMacroFieldChange('carbsG', value)}
              recommendationText={`Recommended: ${formatValueWithUnit(derived.recommendations.carbsG, 'g')}`}
              disabled={isBusy}
            />
          </ProfileFieldCard>

          <ProfileFieldCard label="Fat (g)">
            <ProfileMacroInput
              value={macroForm.fatG}
              onChange={(value) => onMacroFieldChange('fatG', value)}
              recommendationText={`Recommended: ${formatValueWithUnit(derived.recommendations.fatG, 'g')}`}
              disabled={isBusy}
            />
          </ProfileFieldCard>
        </div>
        <Button variant="secondary" compact onClick={onUseRecommended} disabled={isBusy}>Use recommended</Button>
      </ComposerSectionCard>
    </BottomComposer>
  );
}
