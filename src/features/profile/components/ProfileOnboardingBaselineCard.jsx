import SummaryFieldSection from '../../../components/ui/SummaryFieldSection';
import { appIcons } from '../../../components/ui/appIcons';
import { ONBOARDING_RECORD_READ_STATUS } from '../../../domain/onboardingRecordStatus';
import styles from './ProfileOnboardingBaselineCard.module.css';

function buildFallbackField(onboardingRecordLoading, onboardingRecordStatus) {
  if (onboardingRecordLoading) {
    return {
      key: 'loading',
      label: 'Baseline',
      value: 'Loading…',
      muted: true,
    };
  }

  if (onboardingRecordStatus === ONBOARDING_RECORD_READ_STATUS.FAILED) {
    return {
      key: 'unavailable',
      label: 'Baseline',
      value: 'Unavailable right now',
      muted: true,
    };
  }

  if (onboardingRecordStatus === ONBOARDING_RECORD_READ_STATUS.INVALID) {
    return {
      key: 'invalid',
      label: 'Baseline',
      value: 'Needs refresh',
      muted: true,
    };
  }

  return {
    key: 'missing',
    label: 'Baseline',
    value: 'Not saved yet',
    muted: true,
  };
}

export default function ProfileOnboardingBaselineCard({
  fields = [],
  onboardingRecordLoading = false,
  onboardingRecordStatus = ONBOARDING_RECORD_READ_STATUS.MISSING,
}) {
  const baselineFields = fields.length > 0
    ? fields
    : [buildFallbackField(onboardingRecordLoading, onboardingRecordStatus)];

  return (
    <div className={styles.baselineSection}>
      <SummaryFieldSection
        icon={appIcons.onboarding.welcome.highlights.start}
        title="Onboarding"
        description="Original setup snapshot for reference."
        fields={baselineFields}
        defaultExpanded={false}
      />
    </div>
  );
}
