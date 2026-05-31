import { useEffect, useMemo, useState } from 'react';

import { getTodayKey } from '../../lib/utils/date';

import {
  buildEngineProjectionAdaptiveScenarioState,
  buildEngineProjectionAppliedMacroPlan,
  buildEngineProjectionMacroModeState,
  buildEngineProjectionScenarioFieldUpdate,
  buildEngineProjectionTargetDateScenarioState,
} from '../../core/engine/indexPublic';
import {
  buildProjectionScenarioState,
  simulateNutritionScenario,
} from './projectionEngine';

export default function useProjectionScenarioController({ savedProfile, historyDays }) {
  const baselineScenario = useMemo(
    () => ({
      ...buildProjectionScenarioState({ profile: savedProfile, target: null }),
      birthDate: savedProfile?.dateOfBirth || '',
      startDate: getTodayKey(),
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

  const adaptiveMacroRecommendation = useMemo(
    () => buildEngineProjectionAppliedMacroPlan({
      goal: scenario.goal,
      calories: simulation.adaptiveRecommendation.recommendedCalories,
      currentWeightKg: scenario.currentWeightKg,
      suggestedMacros: simulation.adaptiveRecommendation.suggestedMacros,
    }),
    [
      simulation.adaptiveRecommendation.recommendedCalories,
      simulation.adaptiveRecommendation.suggestedMacros,
      scenario.currentWeightKg,
      scenario.goal,
    ]
  );

  const updateField = (key, value) => {
    setScenario((previous) => buildEngineProjectionScenarioFieldUpdate({ previousScenario: previous, key, value }));
  };

  const toggleMacroMode = (nextMode) => {
    setScenario((previous) => buildEngineProjectionMacroModeState({ previousScenario: previous, nextMode, macroPlan: simulation.macroPlan }));
  };

  const applyAdaptivePlan = () => {
    setScenario((previous) => buildEngineProjectionAdaptiveScenarioState({
      previousScenario: previous,
      adaptiveRecommendation: simulation.adaptiveRecommendation,
      adaptiveMacroRecommendation,
    }));
  };

  const applyTargetDatePlan = () => {
    setScenario((previous) => buildEngineProjectionTargetDateScenarioState({
      previousScenario: previous,
      targetDatePlan: simulation.targetDatePlan,
    }));
  };

  return {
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
  };
}
