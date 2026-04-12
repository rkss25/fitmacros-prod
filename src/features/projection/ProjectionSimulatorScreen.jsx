import { useEffect, useMemo, useState } from 'react';

import {
  buildEngineProjectionAdaptiveScenarioState,
  buildEngineProjectionAppliedMacroPlan,
  buildEngineProjectionMacroModeState,
  buildEngineProjectionScenarioFieldUpdate,
  buildEngineProjectionTargetDateScenarioState,
} from '../../core/engine/indexPublic';
import { useSavedProfile } from '../../stores/profileStore.selectors';
import { useHistoryDays } from '../../stores/dailyLogStore.selectors';
import {
  pageLayoutStyle,
  sectionsLayoutStyle,
} from '../../components/layout/screenLayout';
import {
  buildProjectionScenarioState,
  simulateNutritionScenario,
} from './projectionEngine';
import ProjectionStickySummary from './components/ProjectionStickySummary';
import ProjectionInputsPanel from './components/ProjectionInputsPanel';
import ProjectionDetailedReportOverlay from './components/ProjectionDetailedReportOverlay';

export default function ProjectionSimulatorScreen() {
  const savedProfile = useSavedProfile();
  const historyDays = useHistoryDays();

  const baselineScenario = useMemo(
    () => ({
      ...buildProjectionScenarioState({
        profile: savedProfile,
      target: null,
      }),
      birthDate: savedProfile?.dateOfBirth || '',
    }),
    [savedProfile]
  );

  const [scenario, setScenario] = useState(baselineScenario);
  const [showDetailedReport, setShowDetailedReport] = useState(false);

  useEffect(() => {
    setScenario(baselineScenario);
  }, [baselineScenario]);

  const simulation = useMemo(
    () => simulateNutritionScenario(scenario, historyDays),
    [scenario, historyDays]
  );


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

  const adaptiveMacroRecommendation = useMemo(
    () =>
      buildEngineProjectionAppliedMacroPlan({
        goal: scenario.goal,
        calories: adaptiveRecommendation.recommendedCalories,
        currentWeightKg: scenario.currentWeightKg,
        suggestedMacros: adaptiveRecommendation.suggestedMacros,
      }),
    [
      adaptiveRecommendation.recommendedCalories,
      adaptiveRecommendation.suggestedMacros,
      scenario.currentWeightKg,
      scenario.goal,
    ]
  );

  function updateField(key, value) {
    setScenario((previous) =>
      buildEngineProjectionScenarioFieldUpdate({
        previousScenario: previous,
        key,
        value,
      })
    );
  }

  function toggleMacroMode(nextMode) {
    setScenario((previous) =>
      buildEngineProjectionMacroModeState({
        previousScenario: previous,
        nextMode,
        macroPlan,
      })
    );
  }

  function applyAdaptivePlan() {
    setScenario((previous) =>
      buildEngineProjectionAdaptiveScenarioState({
        previousScenario: previous,
        adaptiveRecommendation,
        adaptiveMacroRecommendation,
      })
    );
  }

  function applyTargetDatePlan() {
    setScenario((previous) =>
      buildEngineProjectionTargetDateScenarioState({
        previousScenario: previous,
        targetDatePlan,
      })
    );
  }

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

// FILE: /src/features/projection/ProjectionSimulatorScreen.jsx
