import { Sparkles } from 'lucide-react';

import CompactFeatureSection from '../../../components/layout/CompactFeatureSection';
import Button from '../../../components/ui/Button';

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
      actions={<Sparkles size={15} strokeWidth={2.2} color="var(--text-soft)" />}
    >
      <div style={actionRowStyle}>
        <Button variant="secondary" onClick={onResetToProfile} style={compactButtonStyle}>
          Reset to profile
        </Button>

        <Button variant="secondary" onClick={onApplyAdaptivePlan} style={compactButtonStyle}>
          Apply adaptive target
        </Button>

        <Button
          variant="secondary"
          onClick={onApplyTargetDatePlan}
          style={compactButtonStyle}
          disabled={dateTargetDisabled}
        >
          Apply date target
        </Button>
      </div>
    </CompactFeatureSection>
  );
}

const actionRowStyle = { display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' };
const compactButtonStyle = { minHeight: 36 };
