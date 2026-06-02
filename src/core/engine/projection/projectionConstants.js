export const DEFAULT_START_WEIGHT = 82;
export const DEFAULT_TARGET_WEIGHT = 75;
export const DEFAULT_HEIGHT_CM = 175;
export const DEFAULT_AGE = 30;
export const DEFAULT_WEEKS = 12;
export const KCAL_PER_KG = 7700;
export const PROJECTION_MIN_CALORIES = 900;
export const PROJECTION_MAX_CALORIES = 7000;

export const PROJECTION_EXECUTION_DEFAULT_PERCENT = 100;
export const PROJECTION_RECOVERY_DEFAULT_PERCENT = 70;
export const PROJECTION_BIAS_MIN_PERCENT = -25;
export const PROJECTION_BIAS_MAX_PERCENT = 25;
export const PROJECTION_PROTEIN_BIAS_MIN_PERCENT = -25;
export const PROJECTION_PROTEIN_BIAS_MAX_PERCENT = 25;
export const PROJECTION_RECOVERY_LEVELS = [
  { min: 0, max: 24, label: 'Poor' },
  { min: 25, max: 49, label: 'Limited' },
  { min: 50, max: 74, label: 'Solid' },
  { min: 75, max: 100, label: 'Strong' },
];

export const PROJECTION_PATH_DEFINITIONS = [
  {
    id: 'baseline',
    label: 'Baseline',
    chartKey: 'baselineWeight',
    tone: 'neutral',
    description: 'Keeps the entered calories and macros fixed while body weight and TDEE still adapt over time.',
  },
  {
    id: 'sustainable',
    label: 'Sustainable',
    chartKey: 'sustainableWeight',
    tone: 'steady',
    description: 'Uses a gentler target-focused adjustment that prioritizes lower pressure and plan tolerance.',
  },
  {
    id: 'adaptive',
    label: 'Adaptive',
    chartKey: 'adaptiveWeight',
    tone: 'primary',
    description: 'Recalculates weekly intake as TDEE, remaining goal gap, execution, and recovery assumptions change.',
  },
];

export const PROJECTION_SCALE_INFLUENCE_WEIGHTS = {
  calorieBias: 0.4,
  activityBias: 0.25,
  execution: 0.25,
  proteinBias: 0.05,
  recoveryQuality: 0.05,
};

export const PROJECTION_PLAN_QUALITY_WEIGHTS = {
  execution: 0.3,
  recoveryQuality: 0.3,
  proteinBias: 0.2,
  calorieBias: 0.1,
  activityBias: 0.1,
};
