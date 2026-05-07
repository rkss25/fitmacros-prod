import { useSavedProfile } from '../../stores/profileStore.selectors';
import { useHistoryDays } from '../../stores/dailyLogStore.selectors';
import {
  pageLayoutStyle,
  sectionsLayoutStyle,
} from '../../components/layout/screenLayout';
import useProjectionScenarioController from './useProjectionScenarioController';
import ProjectionStickySummary from './components/ProjectionStickySummary';
import ProjectionInputsPanel from './components/ProjectionInputsPanel';
import ProjectionDetailedReportOverlay from './components/ProjectionDetailedReportOverlay';

export default function ProjectionSimulatorScreen() {
  const savedProfile = useSavedProfile();
  const historyDays = useHistoryDays();
  const {
    baselineScenario,
    scenario,
    setScenario,
    showDetailedReport,
    setShowDetailedReport,
    updateField,
    toggleMacroMode,
    applyAdaptivePlan,
    applyTargetDatePlan,
    adaptiveMacroRecommendation,
    simulation,
  } = useProjectionScenarioController({ savedProfile, historyDays });

  const {
    referenceMetrics,
    macroPlan,
    metrics,
    plateau,
    adaptiveRecommendation,
    targetDatePlan,
    insights,
    sensitivities,
    chart,
    checkpoints,
  } = simulation;

  return (
    <section style={pageLayoutStyle}>
      <div style={sectionsLayoutStyle}>
        <ProjectionStickySummary
          scenario={scenario}
          referenceMetrics={referenceMetrics}
          macroPlan={macroPlan}
          metrics={metrics}
          targetDatePlan={targetDatePlan}
          onOpenDetailedReport={() => setShowDetailedReport(true)}
        />

        <ProjectionInputsPanel
          scenario={scenario}
          referenceMetrics={referenceMetrics}
          macroPlan={macroPlan}
          adaptiveRecommendation={adaptiveRecommendation}
          adaptiveMacroRecommendation={adaptiveMacroRecommendation}
          targetDatePlan={targetDatePlan}
          metrics={metrics}
          onUpdateField={updateField}
          onToggleMacroMode={toggleMacroMode}
          onApplyAdaptivePlan={applyAdaptivePlan}
          onApplyTargetDatePlan={applyTargetDatePlan}
          onResetToProfile={() => setScenario(baselineScenario)}
        />

        {showDetailedReport ? (
          <ProjectionDetailedReportOverlay
            onClose={() => setShowDetailedReport(false)}
            scenario={scenario}
            referenceMetrics={referenceMetrics}
            macroPlan={macroPlan}
            metrics={metrics}
            adaptiveRecommendation={adaptiveRecommendation}
            chart={chart}
            insights={insights}
            sensitivities={sensitivities}
            checkpoints={checkpoints}
            plateau={plateau}
            targetDatePlan={targetDatePlan}
          />
        ) : null}
      </div>
    </section>
  );
}
