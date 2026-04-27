import Card from '../../../components/ui/Card';
import {
  sectionDescriptionTextStyle,
  sectionEyebrowTextStyle,
  sectionHeaderCopyLayoutStyle,
  sectionHeaderRowLayoutStyle,
  sectionTitleTextStyle,
} from '../../../components/layout/screenLayout';
import { formatActivityLevelLabel, formatGoalLabel } from '../../../lib/utils/text';
import { formatValueWithUnit } from '../../../lib/utils/format';

export default function ProfileOnboardingBaselineCard({
  onboardingRecord,
  onboardingRecordLoading = false,
}) {
  if (!onboardingRecordLoading && !onboardingRecord) {
    return null;
  }

  return (
    <Card variant="subtle" style={workspaceCardStyle} padding="12px">
      <div style={sectionHeaderRowLayoutStyle}>
        <div style={sectionHeaderCopyLayoutStyle}>
          <div style={sectionEyebrowTextStyle}>Starting profile</div>
          <div style={sectionTitleTextStyle}>Your onboarding baseline</div>
          <div style={sectionDescriptionTextStyle}>
            This is the immutable snapshot saved when you first completed setup. It remains separate from your editable current profile.
          </div>
        </div>
      </div>

      {onboardingRecord ? (
        <div style={startingProfileGridStyle}>
          <ProfileHistoryStat label="Starting weight" value={formatValueWithUnit(onboardingRecord.currentWeightKg, 'kg')} />
          <ProfileHistoryStat label="Target weight" value={formatValueWithUnit(onboardingRecord.targetWeightKg, 'kg')} />
          <ProfileHistoryStat label="Goal" value={formatGoalLabel(onboardingRecord.goal)} />
          <ProfileHistoryStat label="Activity" value={formatActivityLevelLabel(onboardingRecord.activityLevel)} />
          <ProfileHistoryStat label="BMR" value={formatValueWithUnit(onboardingRecord.bmr, 'kcal')} />
          <ProfileHistoryStat label="TDEE" value={formatValueWithUnit(onboardingRecord.tdee, 'kcal')} />
          <ProfileHistoryStat label="Protein" value={formatValueWithUnit(onboardingRecord.proteinG, 'g')} />
          <ProfileHistoryStat label="Carbs" value={formatValueWithUnit(onboardingRecord.carbsG, 'g')} />
          <ProfileHistoryStat label="Fat" value={formatValueWithUnit(onboardingRecord.fatG, 'g')} />
          <ProfileHistoryStat label="Calories" value={formatValueWithUnit(onboardingRecord.kcal, 'kcal')} />
        </div>
      ) : (
        <div style={sectionDescriptionTextStyle}>Loading your onboarding baseline…</div>
      )}
    </Card>
  );
}

function ProfileHistoryStat({ label, value }) {
  return (
    <div style={historyStatStyle}>
      <div style={historyStatLabelStyle}>{label}</div>
      <div style={historyStatValueStyle}>{value}</div>
    </div>
  );
}

const workspaceCardStyle = {
  display: 'grid',
  gap: 10,
};

const startingProfileGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
  gap: 10,
};

const historyStatStyle = {
  display: 'grid',
  gap: 4,
  padding: '12px',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--divider)',
  background: 'color-mix(in srgb, var(--surface) 96%, transparent)',
};

const historyStatLabelStyle = {
  fontSize: 'var(--type-size-caption)',
  fontWeight: 'var(--font-weight-bold)',
  lineHeight: 'var(--line-height-tight)',
  letterSpacing: 'var(--tracking-wide)',
  textTransform: 'uppercase',
  color: 'var(--type-color-eyebrow)',
};

const historyStatValueStyle = {
  fontSize: 'var(--type-size-body-strong)',
  fontWeight: 'var(--type-weight-body-strong)',
  lineHeight: 'var(--line-height-snug)',
  color: 'var(--type-color-title)',
};
