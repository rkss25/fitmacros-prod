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
  const [expanded, setExpanded] = useState(false);
  const planningContext =
    scenario.planningMode === 'targetDate'
      ? targetDatePlan?.detail || 'Target date mode'
      : `${referenceMetrics.horizonWeeks} week view`;

  const dateTargetDisabled =
    scenario.planningMode !== 'targetDate' || !targetDatePlan?.requiredCalories;

  return (
    <LogSectionCard
      icon={appIcons.projection.configuration}
      title="Configuration"
      expanded={expanded}
      onToggle={() => setExpanded((current) => !current)}
      bodyClassName={styles.panelBody}
    >
      <div className={styles.panelStack}>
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
    </LogSectionCard>
  );
}
