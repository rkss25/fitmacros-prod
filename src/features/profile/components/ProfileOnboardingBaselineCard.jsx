import SummaryFieldSection from '../../../components/ui/SummaryFieldSection';
import { appIcons } from '../../../components/ui/appIcons';
import styles from './ProfileOnboardingBaselineCard.module.css';

export default function ProfileOnboardingBaselineCard({
  fields = [],
  onboardingRecordLoading = false,
}) {
  const baselineFields = fields.length > 0
    ? fields
    : [
        {
          key: onboardingRecordLoading ? 'loading' : 'missing',
          label: 'Baseline',
          value: onboardingRecordLoading ? 'Loading…' : 'Not saved yet',
          muted: true,
        },
      ];

  return (
    <div className={styles.baselineSection}>
      <SummaryFieldSection
        icon={appIcons.onboarding.welcome.highlights.start}
        title="Onboarding"
        description="Original setup snapshot for reference."
        fields={baselineFields}
      />
    </div>
  );
}
