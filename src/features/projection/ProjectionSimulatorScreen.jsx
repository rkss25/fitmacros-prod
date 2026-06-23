import PremiumFeatureGate from '../../components/premium/PremiumFeatureGate';
import { featureKeys } from '../../domain/features';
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
    scenarios,
  } = simulation;

  return (
    <section className={screenStyles.page}>
      <PremiumFeatureGate
        featureKey={featureKeys.simulator}
        source="projection-simulator"
        fallbackTab="more"
      >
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
            targetValidation={targetValidation}
            onUpdateField={updateField}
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
              scenarios={scenarios}
              plateau={plateau}
              targetDatePlan={targetDatePlan}
            />
          ) : null}
        </div>
      </PremiumFeatureGate>
    </section>
  );
}
