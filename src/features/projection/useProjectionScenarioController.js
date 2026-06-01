import { useEffect, useMemo, useState } from 'react';

import { getTodayKey } from '../../lib/utils/date';
import { calculateCaloriesFromMacros } from '../../domain/macros';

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
    setScenario((previous) => {
      const fieldUpdatedScenario = buildEngineProjectionScenarioFieldUpdate({
        previousScenario: previous,
        key,
        value,
      });

      if (!shouldRefreshTargetsForProfileField(key, value)) {
        return fieldUpdatedScenario;
      }

      const refreshedScenario = buildProjectionScenarioState({
        profile: {
          dateOfBirth: fieldUpdatedScenario.birthDate,
          sex: fieldUpdatedScenario.sex,
          heightCm: fieldUpdatedScenario.heightCm,
          currentWeightKg: fieldUpdatedScenario.currentWeightKg,
          targetWeightKg: fieldUpdatedScenario.targetWeightKg,
          activityLevel: fieldUpdatedScenario.activityLevel,
          goal: fieldUpdatedScenario.goal,
        },
        target: null,
      });

      const nextMacroInputs = buildRefreshedMacroInputs({
        previousScenario: fieldUpdatedScenario,
        refreshedScenario,
      });

      return {
        ...fieldUpdatedScenario,
        age: refreshedScenario.age,
        calories: refreshedScenario.calories,
        ...nextMacroInputs,
      };
    });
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


const PROFILE_TARGET_REFRESH_FIELDS = new Set([
  'birthDate',
  'sex',
  'heightCm',
  'currentWeightKg',
  'targetWeightKg',
  'activityLevel',
  'goal',
]);

function shouldRefreshTargetsForProfileField(key, value) {
  if (!PROFILE_TARGET_REFRESH_FIELDS.has(key)) {
    return false;
  }

  if (value === '') {
    return false;
  }

  if (['heightCm', 'currentWeightKg', 'targetWeightKg'].includes(key)) {
    return Number.isFinite(Number(value));
  }

  return true;
}

function buildRefreshedMacroInputs({ previousScenario, refreshedScenario }) {
  if (previousScenario?.macroMode !== 'percent') {
    return {
      proteinInput: refreshedScenario.proteinInput,
      carbsInput: refreshedScenario.carbsInput,
      fatInput: refreshedScenario.fatInput,
    };
  }

  const calories = Number(refreshedScenario.calories || 0);
  const macroCalories = calculateCaloriesFromMacros({
    proteinG: refreshedScenario.proteinInput,
    carbsG: refreshedScenario.carbsInput,
    fatG: refreshedScenario.fatInput,
  });
  const denominator = macroCalories > 0 ? macroCalories : calories;

  if (!denominator) {
    return {
      proteinInput: previousScenario.proteinInput,
      carbsInput: previousScenario.carbsInput,
      fatInput: previousScenario.fatInput,
    };
  }

  return {
    proteinInput: Math.round((Number(refreshedScenario.proteinInput || 0) * 4 * 100) / denominator),
    carbsInput: Math.round((Number(refreshedScenario.carbsInput || 0) * 4 * 100) / denominator),
    fatInput: Math.round((Number(refreshedScenario.fatInput || 0) * 9 * 100) / denominator),
  };
}
