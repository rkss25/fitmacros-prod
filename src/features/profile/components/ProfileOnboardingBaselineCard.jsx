import Card from '../../../components/ui/Card';
import styles from './ProfileOnboardingBaselineCard.module.css';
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
    <Card variant="subtle" className={styles.workspaceCard} padding="12px">
      <div className={styles.headerRow}>
        <div className={styles.headerCopy}>
          <div className={styles.eyebrow}>Starting profile</div>
          <div className={styles.title}>Your onboarding baseline</div>
          <div className={styles.description}>
            This is the immutable snapshot saved when you first completed setup. It remains separate from your editable current profile.
          </div>
        </div>
      </div>

      {onboardingRecord ? (
        <div className={styles.startingProfileGrid}>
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
        <div className={styles.description}>Loading your onboarding baseline…</div>
      )}
    </Card>
  );
}

function ProfileHistoryStat({ label, value }) {
  return (
    <div className={styles.historyStat}>
      <div className={styles.historyStatLabel}>{label}</div>
      <div className={styles.historyStatValue}>{value}</div>
    </div>
  );
}

