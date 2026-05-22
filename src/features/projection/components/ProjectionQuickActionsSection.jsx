import { appIcons } from '../../../components/ui/appIcons';

import CompactFeatureSection from '../../../components/layout/CompactFeatureSection';
import Button from '../../../components/ui/Button';

import styles from './ProjectionQuickActionsSection.module.css';

export default function ProjectionQuickActionsSection({
  dateTargetDisabled,
  onResetToProfile,
  onApplyAdaptivePlan,
  onApplyTargetDatePlan,
}) {
  return (
    <CompactFeatureSection
      title="Quick actions"
      description="Use the adaptive target to rebalance the plan or reset back to the saved profile baseline."
      actions={<appIcons.projection.sparkles size={15} strokeWidth={2.2} color="var(--text-soft)" />}
    >
      <div className={styles.actionRow}>
        <Button variant="secondary" onClick={onResetToProfile} className={styles.compactButton}>
          Reset to profile
        </Button>

        <Button variant="secondary" onClick={onApplyAdaptivePlan} className={styles.compactButton}>
          Apply adaptive target
        </Button>

        <Button
          variant="secondary"
          onClick={onApplyTargetDatePlan}
          className={styles.compactButton}
          disabled={dateTargetDisabled}
        >
          Apply date target
        </Button>
      </div>
    </CompactFeatureSection>
  );
}
