import { ALIGNMENT_WEIGHTS } from './weights';
import {
  ACTIVITY_MULTIPLIERS,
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
} from './thresholds';
import { CORE_ENGINE_ID, CORE_ENGINE_VERSION } from './version';

export const FORMULA_REGISTRY = {
  engineId: CORE_ENGINE_ID,
  version: CORE_ENGINE_VERSION,
  physiology: {
    bmr: 'mifflin_st_jeor',
    tdee: 'bmr_x_activity_multiplier',
    activityMultipliers: ACTIVITY_MULTIPLIERS,
  },
  calories: {
    adjustmentStrategy: 'tdee_relative_with_goal_bounds',
    adjustmentRates: GOAL_CALORIE_ADJUSTMENT_RATES,
    adjustmentBounds: GOAL_CALORIE_ADJUSTMENT_BOUNDS,
    floors: CALORIE_FLOORS,
    hardMin: CALORIE_HARD_MIN,
    surplusCapDelta: CALORIE_SURPLUS_CAP_DELTA,
  },
  protein: {
    reference: 'current_body_weight_default',
    factors: PROTEIN_FACTORS,
    floors: PROTEIN_FLOORS,
    balancingRole: 'not_allowed',
  },
  macroDistribution: {
    hierarchy: ['protein_fixed', 'fat_bounded', 'carbs_remainder'],
    fatFactors: FAT_FACTORS,
    fatMinAbsoluteG: FAT_MIN_ABSOLUTE_G,
    fatMinKcalPercent: FAT_MIN_KCAL_PERCENT,
    fatPreferredMaxPercent: FAT_PREFERRED_MAX_PERCENT,
    carbFloorG: CARB_FLOOR_G,
    carbFloorMaxG: CARB_FLOOR_MAX_G,
    carbMinGPerKg: CARB_MIN_G_PER_KG,
    carbPreferredMaxPercent: CARB_PREFERRED_MAX_PERCENT,
  },
  alignment: {
    thresholds: ALIGNMENT_THRESHOLDS,
    weights: ALIGNMENT_WEIGHTS,
  },
  behavior: {
    adherenceOnTargetPercent: ADHERENCE_ON_TARGET_PERCENT,
  },
};
