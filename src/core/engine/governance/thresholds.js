export const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export const CALORIE_FLOORS = {
  female: 1200,
  male: 1400,
};

export const CALORIE_HARD_MIN = 800;
export const CALORIE_SURPLUS_CAP_DELTA = 1000;

export const GOAL_CALORIE_ADJUSTMENT_RATES = {
  cut: -0.12,
  maintain: 0,
  gain: 0.08,
};

export const GOAL_CALORIE_ADJUSTMENT_BOUNDS = {
  cut: { min: 250, max: 500 },
  maintain: { min: 0, max: 0 },
  gain: { min: 150, max: 300 },
};

export const PROTEIN_FACTORS = {
  cut: 2.2,
  maintain: 1.85,
  gain: 2.0,
};

export const PROTEIN_FLOORS = {
  cut: 1.8,
  maintain: 1.6,
  gain: 1.6,
};

export const FAT_FACTORS = {
  cut: 0.7,
  maintain: 0.75,
  gain: 0.8,
};

export const FAT_MIN_ABSOLUTE_G = 35;
export const FAT_MIN_KCAL_PERCENT = 0.2;
export const FAT_PREFERRED_MAX_PERCENT = 0.35;
export const CARB_FLOOR_G = 50;
export const CARB_MIN_G_PER_KG = {
  cut: 0.8,
  maintain: 1.0,
  gain: 1.2,
};
export const CARB_FLOOR_MAX_G = 140;
export const CARB_PREFERRED_MAX_PERCENT = 0.6;

export const ALIGNMENT_THRESHOLDS = {
  slight: 0.05,
  moderate: 0.15,
  strong: 0.25,
  wellAlignedMin: 92,
  slightlyMisalignedMin: 80,
  materiallyMisalignedMin: 65,
};

export const ADHERENCE_ON_TARGET_PERCENT = 0.05;
