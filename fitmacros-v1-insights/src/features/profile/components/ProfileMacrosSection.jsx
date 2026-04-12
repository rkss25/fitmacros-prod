import { typography } from '../../../styles/typography';
import { formatValueWithUnit } from '../../../lib/utils/format';
import { ProfileActionBar, ProfileActionButton } from './ProfileActionBar';
import {
  ProfileFieldCard,
  ProfileMacroInput,
  ProfileReadOnlyControl,
  ProfileSectionCard,
  ProfileSubsectionCard,
  profileFormGridStyle,
  profileScreenSectionStyle,
} from './ProfileCommon';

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
        <div style={profileFormGridStyle}>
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
        <div style={profileFormGridStyle}>
          <ProfileFieldCard label="Calories">
            <ProfileMacroInput
              value={macroForm.kcal}
              onChange={(value) => onFieldChange('kcal', value)}
              recommendationText={`Recommended: ${formatValueWithUnit(
                derived.recommendations.kcal,
                'kcal'
              )}`}
              disabled={!editing}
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
            <div style={profileEmbeddedEyebrowStyle}>Targets</div>
            <div style={profileEmbeddedTitleStyle}>Daily macro targets</div>
          </div>
          <div style={profileEmbeddedActionsStyle}>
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
    <section style={profileScreenSectionStyle}>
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

// FILE: /src/features/profile/components/ProfileMacrosSection.jsx
