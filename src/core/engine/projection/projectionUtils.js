import { DEFAULT_WEEKS } from './projectionConstants';

export function addDaysToIsoDate(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

export function getProteinRange(goal, currentWeightKg) {
  const referenceWeight = Math.max(Number(currentWeightKg || 0), 1);

  if (goal === 'cut') {
    return {
      floor: 1.8,
      optimalMin: 2,
      optimalMax: 2.4,
      recommendedGramsMin: round(referenceWeight * 2, 0),
      recommendedGramsMax: round(referenceWeight * 2.4, 0),
    };
  }

  if (goal === 'gain') {
    return {
      floor: 1.6,
      optimalMin: 1.8,
      optimalMax: 2.2,
      recommendedGramsMin: round(referenceWeight * 1.8, 0),
      recommendedGramsMax: round(referenceWeight * 2.2, 0),
    };
  }

  return {
    floor: 1.6,
    optimalMin: 1.7,
    optimalMax: 2,
    recommendedGramsMin: round(referenceWeight * 1.7, 0),
    recommendedGramsMax: round(referenceWeight * 2, 0),
  };
}

export function normalizedCaloriesForRisk(calories, currentWeightKg) {
  return currentWeightKg > 0 ? round(calories / currentWeightKg, 1) : 0;
}

export function parseWeeksMode(value) {
  switch (value) {
    case '4w':
      return 4;
    case '8w':
      return 8;
    case '12w':
      return 12;
    case 'custom':
      return DEFAULT_WEEKS;
    default:
      return DEFAULT_WEEKS;
  }
}

export function getWeeksUntilTargetDate(targetDate) {
  const normalized = normalizeTargetDate(targetDate);
  const today = new Date();
  const target = new Date(`${normalized}T00:00:00`);
  const diffMs = target.getTime() - today.setHours(0, 0, 0, 0);
  const weeks = Math.ceil(diffMs / (1000 * 60 * 60 * 24 * 7));
  return clampNumber(weeks, 1, 52, DEFAULT_WEEKS);
}

export function normalizeTargetDate(value) {
  if (!value) {
    return addDaysToIsoDate(DEFAULT_WEEKS * 7);
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return addDaysToIsoDate(DEFAULT_WEEKS * 7);
  }

  return parsed.toISOString().slice(0, 10);
}


export function normalizeProjectionTodayKey(value) {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  return new Date().toISOString().slice(0, 10);
}

export function percentToRatio(value, fallback = 85) {
  const normalized = Number(value);
  if (!Number.isFinite(normalized)) {
    return fallback / 100;
  }

  if (normalized <= 1) {
    return clampRatio(normalized);
  }

  return clampRatio(normalized / 100);
}


export function formatSignedNumber(value, decimals = 2) {
  const number = round(value, decimals);
  return `${number > 0 ? '+' : ''}${number}`;
}

export function capitalizeLabel(value) {
  const text = String(value || '');
  if (!text) {
    return '';
  }

  return `${text.slice(0, 1).toUpperCase()}${text.slice(1)}`;
}

export function clampRatio(value, min = 0.45, max = 1) {
  const normalized = Number(value);
  if (!Number.isFinite(normalized)) {
    return min;
  }

  return Math.min(max, Math.max(min, normalized));
}

export function clampNumber(value, min, max, fallback) {
  const normalized = Number(value);
  if (!Number.isFinite(normalized)) {
    return fallback;
  }

  return Math.min(max, Math.max(min, normalized));
}

export function round(value, decimals = 0) {
  const factor = 10 ** decimals;
  return Math.round(Number(value || 0) * factor) / factor;
}
