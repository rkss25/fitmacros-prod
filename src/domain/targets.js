import { calculateCaloriesFromMacros } from './macros';
import { calculateTdee, normalizeProfileGoalValue } from './profile';
import { GOAL_VALUES, normalizeGoalValue } from './goals';

const TARGET_LIMITS = {
  minCalories: 800,
  maxCalories: 8000,
  minMacroGrams: 0,
  maxMacroGrams: 1000,
  minWeightKg: 25,
  maxWeightKg: 400,
};

function toFiniteNumber(value, fallback = 0) {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return fallback;
  }

  return numericValue;
}

function toWholeNumber(value) {
  return Math.round(toFiniteNumber(value, 0));
}

function clampWholeNumber(value, min, max) {
  return Math.min(Math.max(toWholeNumber(value), min), max);
}

export function getSuggestedCaloriesFromTdee(tdee, goal) {
  const safeTdee = toWholeNumber(tdee);
  const normalizedGoal = normalizeGoalValue(goal);

  if (!safeTdee) return 0;

  if (normalizedGoal === GOAL_VALUES.CUT) {
    return Math.max(safeTdee - 300, 0);
  }

  if (normalizedGoal === GOAL_VALUES.GAIN) {
    return safeTdee + 300;
  }

  return safeTdee;
}

export function getGoalAdjustedCalories(profile) {
  return getSuggestedCaloriesFromTdee(
    calculateTdee(profile),
    profile?.goal || GOAL_VALUES.MAINTAIN
  );
}

export function getReferenceWeightKg({
  goal,
  currentWeightKg,
  targetWeightKg,
}) {
  const normalizedGoal = normalizeGoalValue(goal);
  const currentWeight = toFiniteNumber(currentWeightKg);
  const targetWeight = toFiniteNumber(targetWeightKg);

  if (normalizedGoal === GOAL_VALUES.CUT) {
    return targetWeight || currentWeight;
  }

  if (normalizedGoal === GOAL_VALUES.GAIN) {
    return targetWeight || currentWeight;
  }

  return currentWeight || targetWeight;
}

export function buildMacroRecommendations({
  goal,
  currentWeightKg,
  targetWeightKg,
  suggestedCalories,
}) {
  const normalizedGoal = normalizeGoalValue(goal);
  const kcal = toWholeNumber(suggestedCalories);
  const referenceWeight = getReferenceWeightKg({
    goal: normalizedGoal,
    currentWeightKg,
    targetWeightKg,
  });

  const proteinFactor =
    normalizedGoal === GOAL_VALUES.CUT
      ? 2.2
      : normalizedGoal === GOAL_VALUES.GAIN
      ? 2.0
      : 1.8;

  const fatFactor =
    normalizedGoal === GOAL_VALUES.CUT
      ? 0.7
      : normalizedGoal === GOAL_VALUES.GAIN
      ? 0.8
      : 0.75;

  const proteinG = Math.max(toWholeNumber(referenceWeight * proteinFactor), 0);
  const fatG = Math.max(toWholeNumber(referenceWeight * fatFactor), 0);
  const remainingCalories = Math.max(kcal - proteinG * 4 - fatG * 9, 0);
  const carbsG = Math.max(toWholeNumber(remainingCalories / 4), 0);

  return {
    goal: normalizedGoal,
    kcal,
    proteinG,
    carbsG,
    fatG,
  };
}

export function normalizeTarget(target = null) {
  if (!target) return null;

  return {
    ...target,
    goal: normalizeGoalValue(target.goal),
    kcal: Math.max(toWholeNumber(target.kcal), 0),
    proteinG: Math.max(toWholeNumber(target.proteinG), 0),
    carbsG: Math.max(toWholeNumber(target.carbsG), 0),
    fatG: Math.max(toWholeNumber(target.fatG), 0),
    currentWeightKg: Math.max(toFiniteNumber(target.currentWeightKg), 0),
    targetWeightKg: Math.max(
      toFiniteNumber(target.targetWeightKg, target.currentWeightKg || 0),
      0
    ),
  };
}

export function validateTargetInput(target = {}) {
  const normalizedTarget = normalizeTarget({
    ...target,
    goal: normalizeProfileGoalValue(target.goal),
  });
  const errors = {};

  if (
    normalizedTarget.kcal < TARGET_LIMITS.minCalories ||
    normalizedTarget.kcal > TARGET_LIMITS.maxCalories
  ) {
    errors.kcal = `Calories must be between ${TARGET_LIMITS.minCalories} and ${TARGET_LIMITS.maxCalories}.`;
  }

  if (
    normalizedTarget.proteinG < TARGET_LIMITS.minMacroGrams ||
    normalizedTarget.proteinG > TARGET_LIMITS.maxMacroGrams
  ) {
    errors.proteinG = `Protein must be between ${TARGET_LIMITS.minMacroGrams} g and ${TARGET_LIMITS.maxMacroGrams} g.`;
  }

  if (
    normalizedTarget.carbsG < TARGET_LIMITS.minMacroGrams ||
    normalizedTarget.carbsG > TARGET_LIMITS.maxMacroGrams
  ) {
    errors.carbsG = `Carbs must be between ${TARGET_LIMITS.minMacroGrams} g and ${TARGET_LIMITS.maxMacroGrams} g.`;
  }

  if (
    normalizedTarget.fatG < TARGET_LIMITS.minMacroGrams ||
    normalizedTarget.fatG > TARGET_LIMITS.maxMacroGrams
  ) {
    errors.fatG = `Fat must be between ${TARGET_LIMITS.minMacroGrams} g and ${TARGET_LIMITS.maxMacroGrams} g.`;
  }

  if (calculateCaloriesFromMacros(normalizedTarget) <= 0) {
    errors.macros = 'Macro targets must add up to a valid calorie target.';
  }

  if (
    normalizedTarget.currentWeightKg &&
    (normalizedTarget.currentWeightKg < TARGET_LIMITS.minWeightKg ||
      normalizedTarget.currentWeightKg > TARGET_LIMITS.maxWeightKg)
  ) {
    errors.currentWeightKg = `Current weight must be between ${TARGET_LIMITS.minWeightKg} kg and ${TARGET_LIMITS.maxWeightKg} kg.`;
  }

  if (
    normalizedTarget.targetWeightKg &&
    (normalizedTarget.targetWeightKg < TARGET_LIMITS.minWeightKg ||
      normalizedTarget.targetWeightKg > TARGET_LIMITS.maxWeightKg)
  ) {
    errors.targetWeightKg = `Target weight must be between ${TARGET_LIMITS.minWeightKg} kg and ${TARGET_LIMITS.maxWeightKg} kg.`;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    firstError: Object.values(errors)[0] || '',
    normalizedTarget,
  };
}

export function sanitizeTargetForWrite(target = {}) {
  const validation = validateTargetInput(target);

  if (!validation.isValid) {
    throw new Error(validation.firstError || 'Macro target is invalid.');
  }

  const normalizedTarget = validation.normalizedTarget;

  return {
    goal: normalizeGoalValue(normalizedTarget.goal),
    proteinG: clampWholeNumber(
      normalizedTarget.proteinG,
      TARGET_LIMITS.minMacroGrams,
      TARGET_LIMITS.maxMacroGrams
    ),
    carbsG: clampWholeNumber(
      normalizedTarget.carbsG,
      TARGET_LIMITS.minMacroGrams,
      TARGET_LIMITS.maxMacroGrams
    ),
    fatG: clampWholeNumber(
      normalizedTarget.fatG,
      TARGET_LIMITS.minMacroGrams,
      TARGET_LIMITS.maxMacroGrams
    ),
    kcal: clampWholeNumber(
      normalizedTarget.kcal,
      TARGET_LIMITS.minCalories,
      TARGET_LIMITS.maxCalories
    ),
    currentWeightKg: normalizedTarget.currentWeightKg
      ? Math.min(
          Math.max(normalizedTarget.currentWeightKg, TARGET_LIMITS.minWeightKg),
          TARGET_LIMITS.maxWeightKg
        )
      : 0,
    targetWeightKg: normalizedTarget.targetWeightKg
      ? Math.min(
          Math.max(normalizedTarget.targetWeightKg, TARGET_LIMITS.minWeightKg),
          TARGET_LIMITS.maxWeightKg
        )
      : 0,
  };
}

export function getRecommendedMacroTarget(profile = {}) {
  const normalizedGoal = normalizeGoalValue(profile?.goal);
  const currentWeightKg = toFiniteNumber(
    profile?.weightKg || profile?.currentWeightKg
  );
  const targetWeightKg = toFiniteNumber(
    profile?.targetWeightKg || profile?.goalWeightKg || profile?.weightKg
  );

  const recommendations = buildMacroRecommendations({
    goal: normalizedGoal,
    currentWeightKg,
    targetWeightKg,
    suggestedCalories: getGoalAdjustedCalories(profile),
  });

  return normalizeTarget({
    ...recommendations,
    kcal: calculateCaloriesFromMacros(recommendations),
    currentWeightKg,
    targetWeightKg,
  });
}
