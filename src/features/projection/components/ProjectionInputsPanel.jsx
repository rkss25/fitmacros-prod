import { useState } from 'react';

import LogSectionCard from '../../../components/ui/LogSectionCard';
import { appIcons } from '../../../components/ui/appIcons';
import ProjectionBodyGoalSection from './ProjectionBodyGoalSection';
import ProjectionMacroSection from './ProjectionMacroSection';
import ProjectionPlanningSection from './ProjectionPlanningSection';
import ProjectionQuickActionsSection from './ProjectionQuickActionsSection';

import styles from './ProjectionInputsPanel.module.css';

export default function ProjectionInputsPanel({
  scenario,
  referenceMetrics,
  macroPlan,
  adaptiveRecommendation,
  adaptiveMacroRecommendation,
  targetDatePlan,
  metrics,
  onUpdateField,
  onToggleMacroMode,
  onApplyAdaptivePlan,
  onApplyTargetDatePlan,
  onResetToProfile,
}) {
  const [expanded, setExpanded] = useState(true);
  const planningContext =
    scenario.planningMode === 'targetDate'
      ? targetDatePlan?.detail || 'Choose a future date to estimate the intake needed.'
      : `${referenceMetrics.horizonWeeks} week view using your current body and activity setup.`;

  const dateTargetDisabled =
    scenario.planningMode !== 'targetDate' || !targetDatePlan?.requiredCalories;

  return (
    <LogSectionCard
      icon={appIcons.projection.sparkles}
      title="Scenario setup"
      statusText="Inputs"
      metaText="Edit the body data, daily intake, planning mode, and behaviour influences used by this projection."
      expanded={expanded}
      onToggle={() => setExpanded((current) => !current)}
      bodyClassName={styles.panelBody}
    >
      <div className={styles.panelGrid}>
        <div className={styles.primaryColumn}>
          <ProjectionBodyGoalSection
            scenario={scenario}
            referenceMetrics={referenceMetrics}
            onUpdateField={onUpdateField}
          />

          <ProjectionMacroSection
            scenario={scenario}
            macroPlan={macroPlan}
            adaptiveRecommendation={adaptiveRecommendation}
            adaptiveMacroRecommendation={adaptiveMacroRecommendation}
            onUpdateField={onUpdateField}
            onToggleMacroMode={onToggleMacroMode}
          />
        </div>

        <div className={styles.secondaryColumn}>
          <ProjectionPlanningSection
            scenario={scenario}
            referenceMetrics={referenceMetrics}
            targetDatePlan={targetDatePlan}
            metrics={metrics}
            planningContext={planningContext}
            onUpdateField={onUpdateField}
          />

          <ProjectionQuickActionsSection
            dateTargetDisabled={dateTargetDisabled}
            onResetToProfile={onResetToProfile}
            onApplyAdaptivePlan={onApplyAdaptivePlan}
            onApplyTargetDatePlan={onApplyTargetDatePlan}
          />
        </div>
      </div>
    </LogSectionCard>
  );
}
