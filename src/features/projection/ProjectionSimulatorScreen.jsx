import { useEffect, useMemo, useState } from 'react';

import { getAgeFromDateOfBirth } from '../../domain/profile';
import { useSavedProfile } from '../../stores/profileStore.selectors';
import { useActiveTarget } from '../../stores/targetStore.selectors';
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
  const activeTarget = useActiveTarget();

  const baselineScenario = useMemo(
    () => ({
      ...buildProjectionScenarioState({
        profile: savedProfile,
        target: activeTarget,
      }),
      birthDate: savedProfile?.dateOfBirth || '',
    }),
    [activeTarget, savedProfile]
  );

  const [scenario, setScenario] = useState(baselineScenario);
  const [showDetailedReport, setShowDetailedReport] = useState(false);

  useEffect(() => {
    setScenario(baselineScenario);
  }, [baselineScenario]);

  const simulation = useMemo(
    () => simulateNutritionScenario(scenario),
    [scenario]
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
      buildAdaptiveScenarioMacros({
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
    setScenario((previous) => {
      if (key === 'birthDate') {
        return {
          ...previous,
          birthDate: value,
          age: getAgeFromDateOfBirth(value) || previous.age,
        };
      }

      return {
        ...previous,
        [key]: value,
      };
    });
  }

  function toggleMacroMode(nextMode) {
    if (nextMode === scenario.macroMode) {
      return;
    }

    if (nextMode === 'percent') {
      setScenario((previous) => ({
        ...previous,
        macroMode: 'percent',
        proteinInput: roundDisplay(macroPlan.proteinPct),
        carbsInput: roundDisplay(macroPlan.carbsPct),
        fatInput: roundDisplay(macroPlan.fatPct),
      }));
      return;
    }

    setScenario((previous) => ({
      ...previous,
      macroMode: 'grams',
      proteinInput: roundDisplay(macroPlan.proteinG),
      carbsInput: roundDisplay(macroPlan.carbsG),
      fatInput: roundDisplay(macroPlan.fatG),
    }));
  }

  function applyAdaptivePlan() {
    setScenario((previous) => ({
      ...previous,
      calories: adaptiveRecommendation.recommendedCalories,
      proteinInput:
        previous.macroMode === 'percent'
          ? roundDisplay(adaptiveMacroRecommendation.proteinPct)
          : roundDisplay(adaptiveMacroRecommendation.proteinG),
      carbsInput:
        previous.macroMode === 'percent'
          ? roundDisplay(adaptiveMacroRecommendation.carbsPct)
          : roundDisplay(adaptiveMacroRecommendation.carbsG),
      fatInput:
        previous.macroMode === 'percent'
          ? roundDisplay(adaptiveMacroRecommendation.fatPct)
          : roundDisplay(adaptiveMacroRecommendation.fatG),
    }));
  }

  function applyTargetDatePlan() {
    if (!targetDatePlan?.requiredCalories) {
      return;
    }

    setScenario((previous) => ({
      ...previous,
      calories: targetDatePlan.requiredCalories,
    }));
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

function buildAdaptiveScenarioMacros({
  goal,
  calories,
  currentWeightKg,
  suggestedMacros,
}) {
  const proteinFloorPerKg = goal === 'cut' ? 2 : goal === 'gain' ? 1.8 : 1.7;
  const prioritisedProteinG = Math.max(
    Number(suggestedMacros?.proteinG || 0),
    roundDisplay(Number(currentWeightKg || 0) * proteinFloorPerKg)
  );
  const preservedFatG = Math.max(Number(suggestedMacros?.fatG || 0), 35);
  const remainingCalories = Math.max(
    Number(calories || 0) - prioritisedProteinG * 4 - preservedFatG * 9,
    0
  );
  const carbsG = roundDisplay(remainingCalories / 4);

  return {
    proteinG: prioritisedProteinG,
    carbsG,
    fatG: preservedFatG,
    proteinPct:
      calories > 0
        ? roundDisplay((prioritisedProteinG * 4 * 100) / calories, 1)
        : 0,
    carbsPct: calories > 0 ? roundDisplay((carbsG * 4 * 100) / calories, 1) : 0,
    fatPct:
      calories > 0 ? roundDisplay((preservedFatG * 9 * 100) / calories, 1) : 0,
  };
}

function roundDisplay(value, decimals = 0) {
  const factor = 10 ** decimals;
  return Math.round(Number(value || 0) * factor) / factor;
}

// FILE: /src/features/projection/ProjectionSimulatorScreen.jsx
