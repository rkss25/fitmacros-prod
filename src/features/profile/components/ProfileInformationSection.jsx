import { HelperTooltipLabel } from '../../../components/ui/HelperTooltip';
import { PRODUCT_INLINE_HELPER_TOOLTIP_PROPS } from '../../../components/ui/helperTooltipConfig';
import { ProfileActionBar, ProfileActionButton } from './ProfileActionBar';
import {
  ProfileControl,
  ProfileDateControl,
  ProfileFieldCard,
  ProfileReadOnlyControl,
  ProfileSectionCard,
  ProfileSubsectionCard,
  profileFormGridClassName,
  profileScreenSectionClassName,
  profileSharedHelperLabelStyle,
  profileSharedHelperLabelTextStyle,
} from './ProfileCommon';
import styles from './ProfileInformationSection.module.css';
import {
  activityOptions,
  goalOptions,
  sexOptions,
} from '../lib/profileOptions';
import { formatValueWithUnit } from '../../../lib/utils/format';
import { getGoalOptionLockState } from '../onboarding/utils';

export default function ProfileInformationSection({
  isOnboarding = false,
  editing = false,
  embedded = false,
  opposingEditLocked = false,
  customActions = null,
  infoForm,
  derived,
  isBusy = false,
  onFieldChange,
  onStartEdit,
  onSave,
  onCancel,
}) {
  const goalLockState = getGoalOptionLockState(infoForm);
  const actions = customActions ?? (isOnboarding ? null : !editing ? (
    <ProfileActionBar>
      <ProfileActionButton
        label="Edit"
        onClick={onStartEdit}
        disabled={isBusy || opposingEditLocked}
      />
    </ProfileActionBar>
  ) : (
    <ProfileActionBar>
      <ProfileActionButton
        label="Cancel"
        onClick={onCancel}
        disabled={isBusy}
        variant="ghost"
      />
      <ProfileActionButton label="Save" onClick={onSave} disabled={isBusy} />
    </ProfileActionBar>
  ));

  const content = (
    <>
      <ProfileSubsectionCard
        title="Body metrics"
        description="Used to calculate your age, BMR, TDEE, and suggested targets."
      >
        <div className={profileFormGridClassName}>
          <ProfileFieldCard label="Birth date">
            <ProfileDateControl
              value={infoForm.dateOfBirth}
              onChange={(value) => onFieldChange('dateOfBirth', value)}
              disabled={!editing}
            />
          </ProfileFieldCard>

          <ProfileFieldCard
            label={
              <HelperTooltipLabel
                text="Age"
                tooltip="Calculated automatically from your birth date."
                ariaLabel="Age help"
                gap={5}
                style={profileSharedHelperLabelStyle}
                textStyle={profileSharedHelperLabelTextStyle}
                {...PRODUCT_INLINE_HELPER_TOOLTIP_PROPS}
              />
            }
          >
            <ProfileReadOnlyControl
              value={derived.age ? String(derived.age) : ''}
            />
          </ProfileFieldCard>

          <ProfileFieldCard label="Gender">
            <ProfileControl
              as="select"
              value={infoForm.sex}
              onChange={(event) => onFieldChange('sex', event.target.value)}
              disabled={!editing}
            >
              {sexOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </ProfileControl>
          </ProfileFieldCard>

          <ProfileFieldCard label="Height (cm)">
            <ProfileControl
              type="number"
              value={infoForm.heightCm}
              onChange={(event) =>
                onFieldChange('heightCm', event.target.value)
              }
              limitKey="heightCm"
              disabled={!editing}
            />
          </ProfileFieldCard>

          <ProfileFieldCard label="Current weight (kg)">
            <ProfileControl
              type="number"
              value={infoForm.currentWeightKg}
              onChange={(event) =>
                onFieldChange('currentWeightKg', event.target.value)
              }
              limitKey="weightKg"
              disabled={!editing}
            />
          </ProfileFieldCard>

          <ProfileFieldCard label="Target weight (kg)">
            <ProfileControl
              type="number"
              value={infoForm.targetWeightKg}
              onChange={(event) =>
                onFieldChange('targetWeightKg', event.target.value)
              }
              limitKey="weightKg"
              disabled={!editing}
            />
          </ProfileFieldCard>

          <ProfileFieldCard label="Activity level">
            <ProfileControl
              as="select"
              value={infoForm.activityLevel}
              onChange={(event) =>
                onFieldChange('activityLevel', event.target.value)
              }
              disabled={!editing}
            >
              {activityOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </ProfileControl>
          </ProfileFieldCard>

          <ProfileFieldCard label="Goal" helper={editing ? goalLockState.helper : null}>
            <ProfileControl
              as="select"
              value={infoForm.goal}
              onChange={(event) => onFieldChange('goal', event.target.value)}
              disabled={!editing}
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
            </ProfileControl>
          </ProfileFieldCard>
        </div>
      </ProfileSubsectionCard>

      <ProfileSubsectionCard
        title="Calculated references"
        description="These update automatically from the profile values above."
      >
        <div className={profileFormGridClassName}>
          <ProfileFieldCard
            label={
              <HelperTooltipLabel
                text="BMR"
                tooltip="Estimated resting calories based on your profile details."
                ariaLabel="BMR help"
                gap={5}
                style={profileSharedHelperLabelStyle}
                textStyle={profileSharedHelperLabelTextStyle}
                {...PRODUCT_INLINE_HELPER_TOOLTIP_PROPS}
              />
            }
          >
            <ProfileReadOnlyControl
              value={derived.bmr ? formatValueWithUnit(derived.bmr, 'kcal') : ''}
            />
          </ProfileFieldCard>

          <ProfileFieldCard
            label={
              <HelperTooltipLabel
                text="TDEE"
                tooltip="Estimated daily calories after applying your activity level."
                ariaLabel="TDEE help"
                gap={5}
                style={profileSharedHelperLabelStyle}
                textStyle={profileSharedHelperLabelTextStyle}
                {...PRODUCT_INLINE_HELPER_TOOLTIP_PROPS}
              />
            }
          >
            <ProfileReadOnlyControl
              value={
                derived.tdee ? formatValueWithUnit(derived.tdee, 'kcal') : ''
              }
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
            <div className={styles.embeddedEyebrow}>Information</div>
            <div className={styles.embeddedTitle}>Personal profile</div>
          </div>
          {actions ? (
            <div className={styles.embeddedActions}>{actions}</div>
          ) : null}
        </div>

        {content}
      </section>
    );
  }

  return (
    <section className={profileScreenSectionClassName}>
      <ProfileSectionCard
        title="Personal profile"
        subtitle="Profile inputs used to calculate your references and target suggestions."
        actions={actions}
      >
        {content}
      </ProfileSectionCard>
    </section>
  );
}
