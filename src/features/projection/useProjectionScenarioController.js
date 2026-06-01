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

  const targetValidation = useMemo(
    () => validateProjectionTargets(scenario),
    [scenario]
  );
  const projectionScenario = targetValidation.blocking ? baselineScenario : scenario;

  const simulation = useMemo(
    () => simulateNutritionScenario(projectionScenario, historyDays),
    [projectionScenario, historyDays]
  );

  const adaptiveMacroRecommendation = useMemo(
    () => buildEngineProjectionAppliedMacroPlan({
      goal: projectionScenario.goal,
      calories: simulation.adaptiveRecommendation.recommendedCalories,
      currentWeightKg: projectionScenario.currentWeightKg,
      suggestedMacros: simulation.adaptiveRecommendation.suggestedMacros,
    }),
    [
      simulation.adaptiveRecommendation.recommendedCalories,
      simulation.adaptiveRecommendation.suggestedMacros,
      projectionScenario.currentWeightKg,
      projectionScenario.goal,
    ]
  );


  const updateField = (key, value) => {
    setScenario((previous) => {
      const fieldUpdatedScenario = buildEngineProjectionScenarioFieldUpdate({
        previousScenario: previous,
        key,
        value,
      });
      const directionAlignedScenario = alignScenarioGoalWithWeights(fieldUpdatedScenario);

      if (!shouldRefreshTargetsForProfileField(key, value)) {
        return directionAlignedScenario;
      }

      const refreshedScenario = buildProjectionScenarioState({
        profile: {
          dateOfBirth: directionAlignedScenario.birthDate,
          sex: directionAlignedScenario.sex,
          heightCm: directionAlignedScenario.heightCm,
          currentWeightKg: directionAlignedScenario.currentWeightKg,
          targetWeightKg: directionAlignedScenario.targetWeightKg,
          activityLevel: directionAlignedScenario.activityLevel,
          goal: directionAlignedScenario.goal,
        },
        target: null,
      });

      const nextMacroInputs = buildRefreshedMacroInputs({
        previousScenario: directionAlignedScenario,
        refreshedScenario,
      });

      return {
        ...directionAlignedScenario,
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
    projectionScenario,
    targetValidation,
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

function alignScenarioGoalWithWeights(scenario = {}) {
  return {
    ...scenario,
    goal: deriveGoalFromWeights(scenario.currentWeightKg, scenario.targetWeightKg, scenario.goal),
  };
}

export function deriveGoalFromWeights(currentWeightKg, targetWeightKg, fallback = 'maintain') {
  const current = Number(currentWeightKg);
  const target = Number(targetWeightKg);

  if (!Number.isFinite(current) || !Number.isFinite(target)) {
    return fallback || 'maintain';
  }

  const delta = target - current;
  if (Math.abs(delta) < 0.05) return 'maintain';
  return delta < 0 ? 'cut' : 'gain';
}

export function validateProjectionTargets(scenario = {}) {
  const errors = [];
  const calories = Number(scenario.calories);
  const protein = Number(scenario.proteinInput);
  const carbs = Number(scenario.carbsInput);
  const fat = Number(scenario.fatInput);
  const weight = Number(scenario.currentWeightKg);

  if (!Number.isFinite(calories) || calories < 900 || calories > 6000) {
    errors.push('Calories should be a realistic daily target between 900 and 6000 kcal.');
  }

  if (scenario.macroMode === 'percent') {
    const totalPct = protein + carbs + fat;
    if (![protein, carbs, fat].every((value) => Number.isFinite(value) && value >= 0 && value <= 100)) {
      errors.push('Macro split percentages should be between 0% and 100%.');
    } else if (Math.abs(totalPct - 100) > 1) {
      errors.push(`Macro split should add up to 100%. Current split is ${Math.round(totalPct)}%.`);
    }
  } else {
    if (![protein, carbs, fat].every((value) => Number.isFinite(value) && value >= 0)) {
      errors.push('Protein, carbs, and fat should be zero or higher.');
    }

    if (Number.isFinite(weight) && weight > 0) {
      if (protein > weight * 4) errors.push('Protein is unusually high for this body weight.');
      if (carbs > weight * 10) errors.push('Carbs are unusually high for this body weight.');
      if (fat > weight * 3) errors.push('Fat is unusually high for this body weight.');
    }

    const macroCalories = calculateCaloriesFromMacros({ proteinG: protein, carbsG: carbs, fatG: fat });
    const tolerance = Math.max(150, calories * 0.12);
    if (Number.isFinite(calories) && Number.isFinite(macroCalories) && macroCalories > 0 && Math.abs(macroCalories - calories) > tolerance) {
      errors.push(`Macros equal about ${Math.round(macroCalories)} kcal, which does not match the ${Math.round(calories)} kcal target.`);
    }
  }

  return {
    blocking: errors.length > 0,
    errors,
  };
}
