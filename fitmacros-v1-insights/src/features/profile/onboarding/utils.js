import { formatValueWithUnit } from '../../../lib/utils/format';

export const STORAGE_VERSION = 4;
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

export const GOAL_OPTIONS = [
  { value: 'cut', label: 'Lose weight' },
  { value: 'maintain', label: 'Maintain weight' },
  { value: 'gain', label: 'Gain weight' },
];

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
  return Math.round(value / step) * step;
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
  const fallback = {
    year: today.getFullYear() - 25,
    monthIndex: 0,
    day: 1,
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
      return {
        min: 50,
        max: 260,
        step: 1,
        center: clampNumber(parseNumber(infoForm.heightCm, 170), 50, 260),
        suffix: 'cm',
      };
    case 'currentWeightKg':
      return {
        min: 20,
        max: 300,
        step: 1,
        center: clampNumber(parseNumber(infoForm.currentWeightKg, 70), 20, 300),
        suffix: 'kg',
      };
    case 'targetWeightKg':
      return {
        min: 20,
        max: 300,
        step: 1,
        center: clampNumber(parseNumber(infoForm.currentWeightKg || infoForm.targetWeightKg, 70), 20, 300),
        suffix: 'kg',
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
