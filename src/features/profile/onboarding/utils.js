import { formatValueWithUnit } from '../../../lib/utils/format';

export const STORAGE_VERSION = 13;
export const DEFAULT_HEIGHT_CM = 170;
export const DEFAULT_WEIGHT_KG = 70;
export const MONTH_OPTIONS = [
  { value: 0, label: 'Jan' },
  { value: 1, label: 'Feb' },
  { value: 2, label: 'Mar' },
  { value: 3, label: 'Apr' },
  { value: 4, label: 'May' },
  { value: 5, label: 'Jun' },
  { value: 6, label: 'Jul' },
  { value: 7, label: 'Aug' },
  { value: 8, label: 'Sep' },
  { value: 9, label: 'Oct' },
  { value: 10, label: 'Nov' },
  { value: 11, label: 'Dec' },
];
export const REEL_ITEM_HEIGHT = 32;
export const DATE_REEL_ITEM_HEIGHT = 44;
export const KG_TO_LB = 2.2046226218;
export const CM_TO_FT = 0.032808399;
const WEIGHT_RULER_PX_PER_KG = 7;
const HEIGHT_RULER_PX_PER_CM = 7;

export function getDefaultDateOfBirth(referenceDate = new Date()) {
  return buildIsoDate(referenceDate.getFullYear() - 26, 5, 15);
}

export function inferGoalFromWeights(currentWeightKg, targetWeightKg) {
  const current = parseNumber(currentWeightKg, DEFAULT_WEIGHT_KG);
  const target = parseNumber(targetWeightKg, current);
  const thresholdKg = 0.5;

  if (target < current - thresholdKg) return 'cut';
  if (target > current + thresholdKg) return 'gain';
  return 'maintain';
}

export function applyOnboardingDefaults(infoForm = {}) {
  const heightCm = parseNumber(infoForm.heightCm, 0);
  const currentWeightKg = parseNumber(infoForm.currentWeightKg, 0);
  const targetWeightKg = parseNumber(infoForm.targetWeightKg, 0);

  const resolvedCurrentWeightKg = currentWeightKg > 0 ? currentWeightKg : DEFAULT_WEIGHT_KG;
  const resolvedTargetWeightKg = targetWeightKg > 0 ? targetWeightKg : resolvedCurrentWeightKg;

  return {
    ...infoForm,
    dateOfBirth: infoForm.dateOfBirth || getDefaultDateOfBirth(),
    heightCm: String(heightCm > 0 ? heightCm : DEFAULT_HEIGHT_CM),
    currentWeightKg: String(resolvedCurrentWeightKg),
    targetWeightKg: String(resolvedTargetWeightKg),
    goal: infoForm.goal || inferGoalFromWeights(resolvedCurrentWeightKg, resolvedTargetWeightKg),
  };
}

export function buildStorageKey(uid) {
  return `fitmacros:onboarding-draft:${uid || 'guest'}`;
}

export function parseNumber(value, fallback = 0) {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : fallback;
}

export function clampNumber(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function roundToStep(value, step) {
  if (!step) return value;
  const rounded = Math.round(value / step) * step;
  return Number(rounded.toFixed(6));
}

export function kgToLb(value) {
  return parseNumber(value) * KG_TO_LB;
}

export function lbToKg(value) {
  return parseNumber(value) / KG_TO_LB;
}

export function cmToFt(valueCm) {
  return parseNumber(valueCm) * CM_TO_FT;
}

export function ftToCm(valueFt) {
  return parseNumber(valueFt) / CM_TO_FT;
}

export function formatHeightFromCm(valueCm, unit = 'cm') {
  const safeCm = parseNumber(valueCm, DEFAULT_HEIGHT_CM);
  return unit === 'ft' ? Math.round(cmToFt(safeCm) * 10) / 10 : Math.round(safeCm);
}

export function getHeightSliderConfig(valueCm, unit = 'cm') {
  const safeCm = clampNumber(parseNumber(valueCm, DEFAULT_HEIGHT_CM), 120, 230);

  if (unit === 'ft') {
    return {
      min: 4,
      max: 7.5,
      step: 0.1,
      center: Math.round(cmToFt(safeCm) * 10) / 10,
      suffix: 'ft',
      minorStep: 0.1,
      majorStep: 1,
      pixelsPerUnit: HEIGHT_RULER_PX_PER_CM / CM_TO_FT,
    };
  }

  return {
    min: 120,
    max: 230,
    step: 1,
    center: Math.round(safeCm),
    suffix: 'cm',
    minorStep: 1,
    majorStep: 10,
    pixelsPerUnit: HEIGHT_RULER_PX_PER_CM,
  };
}

export function convertHeightInputToCm(value, unit = 'cm') {
  const numericValue = parseNumber(value, DEFAULT_HEIGHT_CM);
  const valueCm = unit === 'ft' ? ftToCm(numericValue) : numericValue;
  return String(Math.round(valueCm * 10) / 10);
}

export function formatWeightFromKg(valueKg, unit = 'kg') {
  const safeKg = parseNumber(valueKg);
  return unit === 'lb' ? Math.round(kgToLb(safeKg)) : Math.round(safeKg);
}

export function getWeightSliderConfig(valueKg, unit = 'kg') {
  const safeKg = clampNumber(parseNumber(valueKg, DEFAULT_WEIGHT_KG), 20, 300);

  if (unit === 'lb') {
    return {
      min: 44,
      max: 661,
      step: 1,
      center: Math.round(kgToLb(safeKg)),
      suffix: 'lb',
      minorStep: 2,
      majorStep: 20,
      pixelsPerUnit: WEIGHT_RULER_PX_PER_KG / KG_TO_LB,
    };
  }

  return {
    min: 20,
    max: 300,
    step: 1,
    center: Math.round(safeKg),
    suffix: 'kg',
    minorStep: 1,
    majorStep: 10,
    pixelsPerUnit: WEIGHT_RULER_PX_PER_KG,
  };
}

export function convertWeightInputToKg(value, unit = 'kg') {
  const numericValue = parseNumber(value);
  const valueKg = unit === 'lb' ? lbToKg(numericValue) : numericValue;
  return String(Math.round(valueKg * 10) / 10);
}

export function buildPlanEvaluation(goal, tdee, kcal) {
  const delta = Math.round(parseNumber(kcal) - parseNumber(tdee));
  const band = 120;

  if (delta <= -band) {
    return {
      relation: 'below',
      alignment: 'fat loss',
      summary: 'Your intake sits below your daily burn.',
      detail: 'This supports a deficit and aligns with fat-loss progress.',
      caution:
        delta <= -700
          ? 'This target may be aggressive. A smaller deficit may be easier to sustain.'
          : '',
    };
  }

  if (delta >= band) {
    return {
      relation: 'above',
      alignment: 'gain',
      summary: 'Your intake sits above your daily burn.',
      detail: 'This supports a surplus and aligns with weight gain.',
      caution:
        goal === 'cut'
          ? 'This conflicts with a fat-loss goal. A lower target would align more closely.'
          : delta >= 800
            ? 'This surplus may be larger than needed. A smaller increase may be easier to sustain.'
            : '',
    };
  }

  return {
    relation: 'near',
    alignment: 'maintenance',
    summary: 'Your intake sits close to your daily burn.',
    detail: 'This aligns with maintenance and creates a stable baseline.',
    caution:
      goal === 'gain'
        ? 'If your goal is to gain, a modest increase above this level may fit better.'
        : goal === 'cut'
          ? 'If your goal is to lose weight, a modest reduction below this level may fit better.'
          : '',
  };
}


export function getGoalLabel(goal) {
  switch (goal) {
    case 'gain':
      return 'Gain weight';
    case 'cut':
      return 'Lose weight';
    default:
      return 'Maintain weight';
  }
}

export function getGoalOptionLockState(infoForm = {}) {
  const expectedGoal = inferGoalFromWeights(infoForm.currentWeightKg, infoForm.targetWeightKg);
  const helper = `${getGoalLabel(expectedGoal)} is selected from your current and target weight. Change your target weight first if your goal changed.`;

  return {
    expectedGoal,
    helper,
    disabledReason: helper,
  };
}

export function getGoalStory(goal) {
  switch (goal) {
    case 'gain':
      return 'We will structure your nutrition around a sustainable surplus.';
    case 'cut':
      return 'We will structure your nutrition around a controlled deficit.';
    default:
      return 'We will structure your nutrition around consistency and stability.';
  }
}

export function getMacroCopy(kind, recommendation) {
  switch (kind) {
    case 'protein':
      return {
        title: 'Protein target',
        description: `Recommended starting point: ${formatValueWithUnit(recommendation, 'g')}. Protein supports recovery, satiety, and muscle retention.`,
      };
    case 'carbs':
      return {
        title: 'Carbohydrate target',
        description: `Recommended starting point: ${formatValueWithUnit(recommendation, 'g')}. Carbs support energy and training performance.`,
      };
    default:
      return {
        title: 'Fat target',
        description: `Recommended starting point: ${formatValueWithUnit(recommendation, 'g')}. Fats support hormonal and dietary balance.`,
      };
  }
}

export function getDaysInMonth(monthIndex, year) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function safeDateParts(dateString) {
  const today = new Date();
  const fallbackDate = getDefaultDateOfBirth(today);
  const fallback = {
    year: parseNumber(fallbackDate.slice(0, 4), today.getFullYear() - 26),
    monthIndex: 5,
    day: 15,
  };

  if (!dateString) {
    return fallback;
  }

  const [yearRaw, monthRaw, dayRaw] = String(dateString).split('-');
  const year = parseNumber(yearRaw, fallback.year);
  const monthIndex = clampNumber(parseNumber(monthRaw, 1) - 1, 0, 11);
  const maxDay = getDaysInMonth(monthIndex, year);
  const day = clampNumber(parseNumber(dayRaw, 1), 1, maxDay);
  return { year, monthIndex, day };
}

export function buildIsoDate(year, monthIndex, day) {
  const safeMonth = String(monthIndex + 1).padStart(2, '0');
  const safeDay = String(day).padStart(2, '0');
  return `${year}-${safeMonth}-${safeDay}`;
}

export function getYears() {
  const currentYear = new Date().getFullYear();
  const years = [];
  for (let year = currentYear - 80; year <= currentYear - 10; year += 1) {
    years.push(year);
  }
  return years.reverse();
}

export function getSliderConfig(stepKey, infoForm, derived, estimatedKcal) {
  switch (stepKey) {
    case 'heightCm':
      return getHeightSliderConfig(infoForm.heightCm, 'cm');
    case 'currentWeightKg':
      return {
        min: 20,
        max: 300,
        step: 1,
        center: clampNumber(parseNumber(infoForm.currentWeightKg, DEFAULT_WEIGHT_KG), 20, 300),
        suffix: 'kg',
        minorStep: 1,
        majorStep: 10,
        pixelsPerUnit: WEIGHT_RULER_PX_PER_KG,
      };
    case 'targetWeightKg':
      return {
        min: 20,
        max: 300,
        step: 1,
        center: clampNumber(
          parseNumber(infoForm.targetWeightKg || infoForm.currentWeightKg, DEFAULT_WEIGHT_KG),
          20,
          300
        ),
        suffix: 'kg',
        minorStep: 1,
        majorStep: 10,
        pixelsPerUnit: WEIGHT_RULER_PX_PER_KG,
      };
    case 'calorie-target':
      return {
        min: 800,
        max: 6000,
        step: 10,
        center: clampNumber(parseNumber(estimatedKcal || derived.tdee || 2200, 2200), 800, 6000),
        suffix: 'kcal',
      };
    default:
      return {
        min: 0,
        max: 100,
        step: 1,
        center: 50,
        suffix: '',
      };
  }
}

export function getMacroSliderConfig(kind, recommendation) {
  const center = clampNumber(parseNumber(recommendation, 0), 25, 420);
  switch (kind) {
    case 'protein':
      return { min: Math.max(60, center - 80), max: Math.min(320, center + 80), step: 1, center, suffix: 'g' };
    case 'carbs':
      return { min: Math.max(60, center - 120), max: Math.min(500, center + 120), step: 1, center, suffix: 'g' };
    default:
      return { min: Math.max(30, center - 45), max: Math.min(160, center + 45), step: 1, center, suffix: 'g' };
  }
}
