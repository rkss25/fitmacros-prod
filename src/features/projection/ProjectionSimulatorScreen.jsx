import { useSavedProfile } from '../../stores/profileStore.selectors';
import { useHistoryDays } from '../../stores/dailyLogStore.selectors';
import screenStyles from '../../components/layout/ScreenScaffold.module.css';
import useProjectionScenarioController from './useProjectionScenarioController';
import ProjectionInputsPanel from './components/ProjectionInputsPanel';
import ProjectionDetailedReportOverlay from './components/ProjectionDetailedReportOverlay';
import ProjectionAnalysisSection from './components/ProjectionAnalysisSection';
import ProjectionChartCard from './components/ProjectionChartCard';

export default function ProjectionSimulatorScreen() {
  const savedProfile = useSavedProfile();
  const historyDays = useHistoryDays();
  const {
    baselineScenario,
    scenario,
    projectionScenario,
    targetValidation,
    setScenario,
    showDetailedReport,
    setShowDetailedReport,
    updateField,
    toggleMacroMode,
    applyAdaptivePlan,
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
    <section className={screenStyles.page}>
      <div className={screenStyles.sections}>
        <ProjectionChartCard
          chart={chart}
          goal={projectionScenario.goal}
          title="Projection"
          scenario={projectionScenario}
          referenceMetrics={referenceMetrics}
          metrics={metrics}
          onOpenDetailedReport={() => setShowDetailedReport(true)}
        />

        <ProjectionAnalysisSection insights={insights} scenario={projectionScenario} metrics={metrics} />

        <ProjectionInputsPanel
          scenario={scenario}
          referenceMetrics={referenceMetrics}
          adaptiveRecommendation={adaptiveRecommendation}
          adaptiveMacroRecommendation={adaptiveMacroRecommendation}
          targetValidation={targetValidation}
          onUpdateField={updateField}
          onToggleMacroMode={toggleMacroMode}
          onApplyAdaptivePlan={applyAdaptivePlan}
          onResetToProfile={() => setScenario(baselineScenario)}
        />

        {showDetailedReport ? (
          <ProjectionDetailedReportOverlay
            onClose={() => setShowDetailedReport(false)}
            scenario={projectionScenario}
            inputScenario={scenario}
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
