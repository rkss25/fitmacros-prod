import SummaryFieldSection from '../../../components/ui/SummaryFieldSection';
import { appIcons } from '../../../components/ui/appIcons';
import styles from './ProfileOnboardingBaselineCard.module.css';

export default function ProfileOnboardingBaselineCard({
  fields = [],
  onboardingRecordLoading = false,
}) {
  if (!onboardingRecordLoading && fields.length === 0) {
    return null;
  }

  return (
    <div className={styles.baselineSection}>
      {fields.length > 0 ? (
        <SummaryFieldSection
          icon={appIcons.onboarding.welcome.highlights.start}
          title="Onboarding"
          description="Original setup snapshot for reference."
          fields={fields}
        />
      ) : (
        <SummaryFieldSection
          icon={appIcons.onboarding.welcome.highlights.start}
          title="Onboarding"
          description="Original setup snapshot for reference."
          fields={[{ key: 'loading', label: 'Baseline', value: 'Loading…', muted: true }]}
        />
      )}
    </div>
  );
}
