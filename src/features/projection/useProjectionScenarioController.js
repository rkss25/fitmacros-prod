import { useEffect, useMemo, useState } from 'react';

import { getTodayKey } from '../../lib/utils/date';
import { calculateCaloriesFromMacros } from '../../domain/macros';

import {
  buildEngineProjectionScenarioFieldUpdate,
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
      macroMode: 'grams',
      planningMode: 'horizon',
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

  const updateField = (key, value) => {
    setScenario((previous) => {
      const fieldUpdatedScenario = buildEngineProjectionScenarioFieldUpdate({
        previousScenario: previous,
        key,
        value,
      });
      const directionAlignedScenario = enforceSimulatorDefaults(alignScenarioGoalWithWeights(fieldUpdatedScenario));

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

      return enforceSimulatorDefaults({
        ...directionAlignedScenario,
        age: refreshedScenario.age,
        calories: refreshedScenario.calories,
        ...nextMacroInputs,
      });
    });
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

function buildRefreshedMacroInputs({ refreshedScenario }) {
  return {
    proteinInput: refreshedScenario.proteinInput,
    carbsInput: refreshedScenario.carbsInput,
    fatInput: refreshedScenario.fatInput,
  };
}


function enforceSimulatorDefaults(scenario = {}) {
  return {
    ...scenario,
    macroMode: 'grams',
    planningMode: 'horizon',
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

  return {
    blocking: errors.length > 0,
    errors,
  };
}
