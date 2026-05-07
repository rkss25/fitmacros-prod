import ProjectionBodyGoalSection from './ProjectionBodyGoalSection';
import ProjectionMacroSection from './ProjectionMacroSection';
import ProjectionPlanningSection from './ProjectionPlanningSection';
import ProjectionQuickActionsSection from './ProjectionQuickActionsSection';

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
  const planningContext =
    scenario.planningMode === 'targetDate'
      ? targetDatePlan?.detail || 'Choose a future date to estimate the intake needed.'
      : `${referenceMetrics.horizonWeeks} week view using your current body and activity setup.`;

  const dateTargetDisabled =
    scenario.planningMode !== 'targetDate' || !targetDatePlan?.requiredCalories;

  return (
    <div style={panelStyle}>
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
  );
}

const panelStyle = { display: 'grid', gap: 'var(--space-3)' };
