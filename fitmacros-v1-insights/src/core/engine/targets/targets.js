import { calculateCaloriesFromMacros } from '../../../domain/macros';
import { normalizeGoalValue } from '../../../domain/goals';
import {
  ENGINE_ADHERENCE_DIRECTIONS,
  ENGINE_ALIGNMENT_DIRECTIONS,
  ENGINE_ALIGNMENT_LABELS,
  ENGINE_ALIGNMENT_STATUSES,
  ENGINE_MACRO_DISTRIBUTION_STATUSES,
} from '../governance/labels';
import {
  ADHERENCE_ON_TARGET_PERCENT,
  ALIGNMENT_THRESHOLDS,
  CALORIE_FLOORS,
  CALORIE_HARD_MIN,
  CALORIE_SURPLUS_CAP_DELTA,
  CARB_FLOOR_G,
  CARB_FLOOR_MAX_G,
  CARB_MIN_G_PER_KG,
  CARB_PREFERRED_MAX_PERCENT,
  FAT_FACTORS,
  FAT_MIN_ABSOLUTE_G,
  FAT_MIN_KCAL_PERCENT,
  FAT_PREFERRED_MAX_PERCENT,
  GOAL_CALORIE_ADJUSTMENT_BOUNDS,
  GOAL_CALORIE_ADJUSTMENT_RATES,
  PROTEIN_FACTORS,
  PROTEIN_FLOORS,
} from '../governance/thresholds';
import { ALIGNMENT_WEIGHTS } from '../governance/weights';
import {
  normalizeEngineProfileInput,
  normalizeEngineTargetInput,
  normalizeEngineSexValue,
} from '../normalization/normalize';
import { computeEngineTdee } from '../physiology/physiology';

function roundToWholeNumber(value) {
  return Math.round(Number(value || 0));
}

function clampToNonNegative(value) {
  return Math.max(roundToWholeNumber(value), 0);
}

function roundPercent(value) {
  return Math.round(Number(value || 0) * 100) / 100;
}

function clampNumber(value, min, max) {
  return Math.min(Math.max(Number(value || 0), min), max);
}

function getGoalCalorieDelta(tdee, goal) {
  const normalizedGoal = normalizeGoalValue(goal);
  const safeTdee = roundToWholeNumber(tdee);
  const rate = GOAL_CALORIE_ADJUSTMENT_RATES[normalizedGoal] || 0;
  const bounds = GOAL_CALORIE_ADJUSTMENT_BOUNDS[normalizedGoal] || { min: 0, max: 0 };

  if (!safeTdee || rate === 0) {
    return 0;
  }

  const absoluteDelta = Math.round(Math.abs(safeTdee * rate));
  return clampNumber(absoluteDelta, bounds.min, bounds.max);
}

export function getEngineCarbFloor(goal, currentWeightKg = 0) {
  const normalizedGoal = normalizeGoalValue(goal);
  const weightBasedFloor = Math.round(
    Math.max(Number(currentWeightKg || 0), 0) * (CARB_MIN_G_PER_KG[normalizedGoal] || CARB_MIN_G_PER_KG.maintain)
  );

  return Math.min(
    Math.max(CARB_FLOOR_G, weightBasedFloor),
    CARB_FLOOR_MAX_G
  );
}

export function getEngineReferenceWeightKg({ currentWeightKg }) {
  return Math.max(Number(currentWeightKg || 0), 0);
}

export function getEngineCalorieFloor(sex) {
  return normalizeEngineSexValue(sex) === 'female'
    ? CALORIE_FLOORS.female
    : CALORIE_FLOORS.male;
}

export function getEngineGoalAdjustedCalories(tdee, goal, sex = 'male') {
  const normalizedGoal = normalizeGoalValue(goal);
  const safeTdee = roundToWholeNumber(tdee);

  if (!safeTdee) {
    return 0;
  }

  const calorieDelta = getGoalCalorieDelta(safeTdee, normalizedGoal);
  const adjustedCalories = normalizedGoal === 'cut'
    ? safeTdee - calorieDelta
    : normalizedGoal === 'gain'
      ? safeTdee + calorieDelta
      : safeTdee;
  const calorieFloor = getEngineCalorieFloor(sex);
  const calorieCap = safeTdee + CALORIE_SURPLUS_CAP_DELTA;
  const flooredCalories = Math.max(adjustedCalories, calorieFloor, CALORIE_HARD_MIN);

  return Math.round(Math.min(flooredCalories, calorieCap));
}

export function getEngineSuggestedCaloriesFromTdee(tdee, goal, sex = 'male') {
  return getEngineGoalAdjustedCalories(tdee, goal, sex);
}

export function getEngineProteinFactor(goal) {
  return PROTEIN_FACTORS[normalizeGoalValue(goal)] || PROTEIN_FACTORS.maintain;
}

export function getEngineProteinFloor(goal, currentWeightKg) {
  return Math.round((PROTEIN_FLOORS[normalizeGoalValue(goal)] || PROTEIN_FLOORS.maintain) * Number(currentWeightKg || 0));
}

export function buildEngineMacroRecommendations({
  goal,
  currentWeightKg,
  targetWeightKg,
  suggestedCalories,
}) {
  const normalizedGoal = normalizeGoalValue(goal);
  const referenceWeightKg = getEngineReferenceWeightKg({
    currentWeightKg,
    targetWeightKg,
  });
  const targetCalories = clampToNonNegative(suggestedCalories);
  const carbFloor = getEngineCarbFloor(normalizedGoal, referenceWeightKg);

  if (!referenceWeightKg || !targetCalories) {
    return {
      goal: normalizedGoal,
      kcal: targetCalories,
      proteinG: 0,
      carbsG: 0,
      fatG: 0,
      referenceWeightKg,
      macroDistributionMode: 'protein_fixed_fat_bounded_carbs_remainder',
      distributionStatus: ENGINE_MACRO_DISTRIBUTION_STATUSES.balanced,
    };
  }

  const proteinG = Math.max(
    roundToWholeNumber(referenceWeightKg * getEngineProteinFactor(normalizedGoal)),
    0
  );
  const initialFatG = Math.max(
    roundToWholeNumber(referenceWeightKg * (FAT_FACTORS[normalizedGoal] || FAT_FACTORS.maintain)),
    0
  );

  const fatMin = Math.max(
    FAT_MIN_ABSOLUTE_G,
    Math.ceil((targetCalories * FAT_MIN_KCAL_PERCENT) / 9)
  );
  const fatPreferredMax = Math.max(
    fatMin,
    Math.floor((targetCalories * FAT_PREFERRED_MAX_PERCENT) / 9)
  );

  let fatG = Math.max(initialFatG, fatMin);
  let distributionStatus =
    fatG > initialFatG
      ? ENGINE_MACRO_DISTRIBUTION_STATUSES.fatFloorApplied
      : ENGINE_MACRO_DISTRIBUTION_STATUSES.balanced;

  const proteinCalories = proteinG * 4;
  const baseRemainingCalories = Math.max(targetCalories - proteinCalories - fatG * 9, 0);
  let carbsG = Math.max(roundToWholeNumber(baseRemainingCalories / 4), 0);
  const carbPreferredMaxCalories = targetCalories * CARB_PREFERRED_MAX_PERCENT;
  const carbCalories = carbsG * 4;

  if (carbCalories > carbPreferredMaxCalories) {
    const requiredCarbCaloriesReduction = carbCalories - carbPreferredMaxCalories;
    const fatGramsToAdd = requiredCarbCaloriesReduction / 9;
    const expandedFatG = Math.min(
      fatPreferredMax,
      fatG + fatGramsToAdd
    );

    if (expandedFatG > fatG) {
      fatG = roundToWholeNumber(expandedFatG);
      distributionStatus = ENGINE_MACRO_DISTRIBUTION_STATUSES.fatRaised;
    }

    const recalculatedCarbCalories = Math.max(
      targetCalories - proteinCalories - fatG * 9,
      0
    );
    carbsG = Math.max(roundToWholeNumber(recalculatedCarbCalories / 4), 0);

    if (carbsG * 4 > carbPreferredMaxCalories + 1) {
      distributionStatus =
        ENGINE_MACRO_DISTRIBUTION_STATUSES.carbHeavyAfterFatExpansion;
    }
  }

  if (carbsG < carbFloor) {
    carbsG = carbFloor;
    const remainingCalories = Math.max(targetCalories - proteinCalories - carbsG * 4, 0);
    fatG = Math.max(roundToWholeNumber(remainingCalories / 9), fatMin);
    fatG = Math.min(fatG, fatPreferredMax);
  }

  const kcal = calculateCaloriesFromMacros({ proteinG, carbsG, fatG });

  return {
    goal: normalizedGoal,
    kcal: roundToWholeNumber(kcal),
    proteinG: roundToWholeNumber(proteinG),
    carbsG: roundToWholeNumber(carbsG),
    fatG: roundToWholeNumber(fatG),
    referenceWeightKg: roundPercent(referenceWeightKg),
    macroDistributionMode: 'protein_fixed_fat_bounded_carbs_remainder',
    distributionStatus,
  };
}

export function getEngineRecommendedTarget(profile = {}) {
  const normalizedProfile = normalizeEngineProfileInput(profile);
  const tdee = computeEngineTdee(normalizedProfile);
  const suggestedCalories = getEngineGoalAdjustedCalories(
    tdee,
    normalizedProfile.goal,
    normalizedProfile.sex
  );

  const recommended = buildEngineMacroRecommendations({
    goal: normalizedProfile.goal,
    currentWeightKg: normalizedProfile.currentWeightKg,
    targetWeightKg: normalizedProfile.targetWeightKg,
    suggestedCalories,
  });

  return {
    ...recommended,
    goal: normalizedProfile.goal,
  };
}

function getComponentDirection(deltaPercent) {
  if (deltaPercent === null || Math.abs(deltaPercent) < ALIGNMENT_THRESHOLDS.slight) {
    return ENGINE_ALIGNMENT_DIRECTIONS.aligned;
  }

  return deltaPercent > 0
    ? ENGINE_ALIGNMENT_DIRECTIONS.higher
    : ENGINE_ALIGNMENT_DIRECTIONS.lower;
}

function getComponentStatus(severityPercent) {
  if (severityPercent < ALIGNMENT_THRESHOLDS.slight) {
    return ENGINE_ALIGNMENT_STATUSES.slight;
  }

  if (severityPercent < ALIGNMENT_THRESHOLDS.moderate) {
    return ENGINE_ALIGNMENT_STATUSES.moderate;
  }

  if (severityPercent < ALIGNMENT_THRESHOLDS.strong) {
    return ENGINE_ALIGNMENT_STATUSES.strong;
  }

  return ENGINE_ALIGNMENT_STATUSES.severe;
}

function buildAlignmentComponent(recommendedValue, activeValue, warningBuilder = null) {
  if (!Number.isFinite(Number(recommendedValue)) || Number(recommendedValue) <= 0) {
    return null;
  }

  const safeRecommended = Number(recommendedValue);
  const safeActive = Number(activeValue || 0);
  const delta = roundPercent(safeActive - safeRecommended);
  const deltaPercent = roundPercent(delta / safeRecommended);
  const severityPercent = roundPercent(Math.abs(deltaPercent));
  const score = Math.max(0, roundPercent(100 - severityPercent * 100));
  const warnings = [];

  if (typeof warningBuilder === 'function') {
    const warning = warningBuilder({
      recommendedValue: safeRecommended,
      activeValue: safeActive,
      delta,
      deltaPercent,
      severityPercent,
    });

    if (warning) {
      warnings.push(warning);
    }
  }

  return {
    recommended: safeRecommended,
    active: safeActive,
    delta,
    deltaPercent,
    severityPercent,
    direction: getComponentDirection(deltaPercent),
    status: getComponentStatus(severityPercent),
    score,
    warnings,
  };
}

export function buildEngineTargetAlignment({
  recommended,
  active,
  sex = 'male',
  currentWeightKg = 0,
  tdee = null,
}) {
  const normalizedRecommended = normalizeEngineTargetInput(recommended);
  const normalizedActive = normalizeEngineTargetInput(active);

  if (!normalizedRecommended || !normalizedActive) {
    return {
      calories: null,
      protein: null,
      carbs: null,
      fat: null,
      overall: null,
      warnings: [],
    };
  }

  const calorieFloor = getEngineCalorieFloor(sex);
  const calorieCap = Number(tdee || 0) > 0 ? Math.round(Number(tdee) + CALORIE_SURPLUS_CAP_DELTA) : null;
  const proteinFloor = getEngineProteinFloor(normalizedRecommended.goal, currentWeightKg);
  const fatMin = Math.max(
    FAT_MIN_ABSOLUTE_G,
    Math.ceil((normalizedActive.kcal * FAT_MIN_KCAL_PERCENT) / 9)
  );
  const fatPreferredMax = Math.max(
    fatMin,
    Math.floor((normalizedActive.kcal * FAT_PREFERRED_MAX_PERCENT) / 9)
  );
  const carbShare = normalizedActive.kcal > 0 ? (normalizedActive.carbsG * 4) / normalizedActive.kcal : 0;

  const calories = buildAlignmentComponent(
    normalizedRecommended.kcal,
    normalizedActive.kcal,
    ({ activeValue }) => {
      if (activeValue < calorieFloor) {
        return 'calories_below_floor';
      }
      if (calorieCap !== null && activeValue > calorieCap) {
        return 'calories_above_cap';
      }
      return null;
    }
  );
  const protein = buildAlignmentComponent(
    normalizedRecommended.proteinG,
    normalizedActive.proteinG,
    ({ activeValue }) => (activeValue < proteinFloor ? 'protein_below_floor' : null)
  );
  const carbs = buildAlignmentComponent(
    normalizedRecommended.carbsG,
    normalizedActive.carbsG,
    () => (carbShare > CARB_PREFERRED_MAX_PERCENT ? 'carbs_above_preferred_share' : null)
  );
  const fat = buildAlignmentComponent(
    normalizedRecommended.fatG,
    normalizedActive.fatG,
    ({ activeValue }) => {
      if (activeValue < fatMin) {
        return 'fat_below_minimum';
      }
      if (activeValue > fatPreferredMax) {
        return 'fat_above_preferred_maximum';
      }
      return null;
    }
  );

  const weightedScore =
    (calories?.score || 0) * ALIGNMENT_WEIGHTS.calories +
    (protein?.score || 0) * ALIGNMENT_WEIGHTS.protein +
    (carbs?.score || 0) * ALIGNMENT_WEIGHTS.carbs +
    (fat?.score || 0) * ALIGNMENT_WEIGHTS.fat;

  const warnings = [
    ...(calories?.warnings || []),
    ...(protein?.warnings || []),
    ...(carbs?.warnings || []),
    ...(fat?.warnings || []),
  ];

  const macroKcalDelta = Math.abs(
    calculateCaloriesFromMacros(normalizedActive) - normalizedActive.kcal
  );

  if (macroKcalDelta > 10) {
    warnings.push('macro_kcal_mismatch_gt_10');
  }

  const hasStrongOrSevere = [calories, protein, carbs, fat].some(
    (component) =>
      component &&
      [ENGINE_ALIGNMENT_STATUSES.strong, ENGINE_ALIGNMENT_STATUSES.severe].includes(component.status)
  );

  let overallLabel = ENGINE_ALIGNMENT_LABELS.stronglyMisaligned;

  if (weightedScore >= ALIGNMENT_THRESHOLDS.wellAlignedMin && !hasStrongOrSevere) {
    overallLabel = ENGINE_ALIGNMENT_LABELS.wellAligned;
  } else if (weightedScore >= ALIGNMENT_THRESHOLDS.slightlyMisalignedMin) {
    overallLabel = ENGINE_ALIGNMENT_LABELS.slightlyMisaligned;
  } else if (weightedScore >= ALIGNMENT_THRESHOLDS.materiallyMisalignedMin) {
    overallLabel = ENGINE_ALIGNMENT_LABELS.materiallyMisaligned;
  }

  return {
    calories,
    protein,
    carbs,
    fat,
    overall: {
      score: roundPercent(weightedScore),
      label: overallLabel,
    },
    warnings: Array.from(new Set(warnings)),
  };
}

export function buildEngineTargetState(profile = {}, activeTarget = null) {
  const normalizedProfile = normalizeEngineProfileInput(profile);
  const recommended = getEngineRecommendedTarget(normalizedProfile);
  const active = normalizeEngineTargetInput(activeTarget) || {
    ...recommended,
    source: 'engine',
    effectiveDate: null,
  };
  const physiologyTdee = computeEngineTdee(normalizedProfile);

  return {
    recommended,
    active,
    alignment: buildEngineTargetAlignment({
      recommended,
      active,
      sex: normalizedProfile.sex,
      currentWeightKg: normalizedProfile.currentWeightKg,
      tdee: physiologyTdee,
    }),
    safeguards: {
      calorieFloor: getEngineCalorieFloor(normalizedProfile.sex),
      calorieCap: physiologyTdee ? Math.round(physiologyTdee + CALORIE_SURPLUS_CAP_DELTA) : null,
      proteinFloor: getEngineProteinFloor(
        normalizedProfile.goal,
        normalizedProfile.currentWeightKg
      ),
      fatMin: recommended.kcal
        ? Math.max(FAT_MIN_ABSOLUTE_G, Math.ceil((recommended.kcal * FAT_MIN_KCAL_PERCENT) / 9))
        : null,
      fatPreferredMax: recommended.kcal
        ? Math.max(
            Math.max(FAT_MIN_ABSOLUTE_G, Math.ceil((recommended.kcal * FAT_MIN_KCAL_PERCENT) / 9)),
            Math.floor((recommended.kcal * FAT_PREFERRED_MAX_PERCENT) / 9)
          )
        : null,
      carbFloor: getEngineCarbFloor(
        normalizedProfile.goal,
        normalizedProfile.currentWeightKg
      ),
      carbPreferredMaxPercent: CARB_PREFERRED_MAX_PERCENT,
    },
  };
}

export function calculateCalorieAdherence(actualKcal, targetKcal) {
  const safeTarget = Number(targetKcal || 0);

  if (safeTarget <= 0) {
    return null;
  }

  return roundPercent(
    Math.max(0, 100 - (Math.abs(Number(actualKcal || 0) - safeTarget) / safeTarget) * 100)
  );
}

export function getCalorieAdherenceDirection(actualKcal, targetKcal) {
  const safeTarget = Number(targetKcal || 0);

  if (safeTarget <= 0) {
    return null;
  }

  const deltaRatio = (Number(actualKcal || 0) - safeTarget) / safeTarget;

  if (Math.abs(deltaRatio) <= ADHERENCE_ON_TARGET_PERCENT) {
    return ENGINE_ADHERENCE_DIRECTIONS.onTarget;
  }

  return deltaRatio > 0
    ? ENGINE_ADHERENCE_DIRECTIONS.over
    : ENGINE_ADHERENCE_DIRECTIONS.under;
}
