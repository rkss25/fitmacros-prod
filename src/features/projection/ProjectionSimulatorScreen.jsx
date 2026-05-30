import { useSavedProfile } from '../../stores/profileStore.selectors';
import { useHistoryDays } from '../../stores/dailyLogStore.selectors';
import screenStyles from '../../components/layout/ScreenScaffold.module.css';
import useProjectionScenarioController from './useProjectionScenarioController';
import ProjectionInputsPanel from './components/ProjectionInputsPanel';
import ProjectionDetailedReportOverlay from './components/ProjectionDetailedReportOverlay';
import ProjectionResultSection from './components/ProjectionResultSection';
import ProjectionAnalysisSection from './components/ProjectionAnalysisSection';
import ProjectionChartCard from './components/ProjectionChartCard';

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
    <section className={screenStyles.page}>
      <div className={screenStyles.sections}>
        <ProjectionResultSection
          scenario={scenario}
          metrics={metrics}
          plateau={plateau}
          targetDatePlan={targetDatePlan}
          onOpenDetailedReport={() => setShowDetailedReport(true)}
        />

        <ProjectionChartCard chart={chart} goal={scenario.goal} title="Projected path" />

        <ProjectionAnalysisSection insights={insights} scenario={scenario} metrics={metrics} />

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
