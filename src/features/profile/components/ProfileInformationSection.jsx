import { typography } from '../../../styles/typography';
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
  profileFormGridStyle,
  profileScreenSectionStyle,
  profileSharedHelperLabelStyle,
  profileSharedHelperLabelTextStyle,
} from './ProfileCommon';
import {
  activityOptions,
  goalOptions,
  sexOptions,
} from '../lib/profileOptions';
import { formatValueWithUnit } from '../../../lib/utils/format';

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
        <div style={profileFormGridStyle}>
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

          <ProfileFieldCard label="Goal">
            <ProfileControl
              as="select"
              value={infoForm.goal}
              onChange={(event) => onFieldChange('goal', event.target.value)}
              disabled={!editing}
            >
              {goalOptions.map((option) => (
                <option key={option.value} value={option.value}>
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
        <div style={profileFormGridStyle}>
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
      <section style={profileEmbeddedSectionStyle}>
        <div style={profileEmbeddedHeaderStyle}>
          <div style={profileEmbeddedCopyStyle}>
            <div style={profileEmbeddedEyebrowStyle}>Information</div>
            <div style={profileEmbeddedTitleStyle}>Personal profile</div>
          </div>
          {actions ? (
            <div style={profileEmbeddedActionsStyle}>{actions}</div>
          ) : null}
        </div>

        {content}
      </section>
    );
  }

  return (
    <section style={profileScreenSectionStyle}>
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

const profileEmbeddedSectionStyle = {
  display: 'grid',
  gap: 10,
};

const profileEmbeddedHeaderStyle = {
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: 8,
  flexWrap: 'wrap',
};

const profileEmbeddedCopyStyle = {
  display: 'grid',
  gap: 2,
  minWidth: 0,
  flex: 1,
};

const profileEmbeddedEyebrowStyle = {
  ...typography.eyebrow,
  letterSpacing: '0.06em',
  color: 'var(--text-muted-ui)',
};

const profileEmbeddedTitleStyle = {
  ...typography.sectionTitle,
};

const profileEmbeddedActionsStyle = {
  flexShrink: 0,
};

// FILE: /src/features/profile/components/ProfileInformationSection.jsx