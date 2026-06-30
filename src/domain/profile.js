import {
  computeEngineBmr,
  computeEngineTdee,
  getEngineActivityMultiplier,
} from '../core/engine/indexPublic';

const PROFILE_LIMITS = {
  minHeightCm: 100,
  maxHeightCm: 260,
  minWeightKg: 25,
  maxWeightKg: 400,
  minAgeYears: 13,
  maxAgeYears: 100,
  allowedSexValues: ['male', 'female'],
  allowedActivityLevels: [
    'sedentary',
    'light',
    'moderate',
    'active',
    'very_active',
  ],
  allowedGoalValues: ['cut', 'maintain', 'gain'],
};

function toFiniteNumber(value, fallback = 0) {
  const parsedValue = Number(value);

  if (!Number.isFinite(parsedValue)) {
    return fallback;
  }

  return parsedValue;
}

function roundToTwoDecimals(value) {
  return Math.round(toFiniteNumber(value) * 100) / 100;
}

function normalizeText(value, fallback = '') {
  return String(value ?? fallback).trim();
}

function clampNumber(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function getExpectedGoalForWeights(currentWeightKg, targetWeightKg) {
  const current = toFiniteNumber(currentWeightKg, 0);
  const target = toFiniteNumber(targetWeightKg, current);
  const thresholdKg = 0.5;

  if (target < current - thresholdKg) return 'cut';
  if (target > current + thresholdKg) return 'gain';
  return 'maintain';
}

export function getGoalWeightAlignmentMessage(profile = {}) {
  const normalizedProfile = normalizeProfileInput(profile);
  const expectedGoal = getExpectedGoalForWeights(
    normalizedProfile.currentWeightKg,
    normalizedProfile.targetWeightKg
  );

  if (normalizedProfile.goal === expectedGoal) return '';

  if (expectedGoal === 'cut') {
    return 'Your target weight is lower than your current weight, so the goal must stay Lose weight.';
  }

  if (expectedGoal === 'gain') {
    return 'Your target weight is higher than your current weight, so the goal must stay Gain weight.';
  }

  return 'Your target weight is close to your current weight, so the goal must stay Maintain weight.';
}

export function normalizeSexValue(value, fallback = 'male') {
  const normalizedValue = normalizeText(value, fallback).toLowerCase();

  if (PROFILE_LIMITS.allowedSexValues.includes(normalizedValue)) {
    return normalizedValue;
  }

  return fallback;
}

export function normalizeActivityLevelValue(value, fallback = 'moderate') {
  const normalizedValue = normalizeText(value, fallback).toLowerCase();

  if (PROFILE_LIMITS.allowedActivityLevels.includes(normalizedValue)) {
    return normalizedValue;
  }

  return fallback;
}

export function normalizeProfileGoalValue(value, fallback = 'maintain') {
  const normalizedValue = normalizeText(value, fallback).toLowerCase();

  if (PROFILE_LIMITS.allowedGoalValues.includes(normalizedValue)) {
    return normalizedValue;
  }

  if (normalizedValue === 'lose') return 'cut';
  if (normalizedValue === 'bulk') return 'gain';

  return fallback;
}

export function normalizeDateOfBirthValue(value) {
  const normalizedValue = normalizeText(value);

  if (!normalizedValue) {
    return '';
  }

  const parsedDate = new Date(normalizedValue);

  if (Number.isNaN(parsedDate.getTime())) {
    return '';
  }

  return parsedDate.toISOString().slice(0, 10);
}

export function getAgeFromDateOfBirth(dateOfBirth) {
  const normalizedDateOfBirth = normalizeDateOfBirthValue(dateOfBirth);

  if (!normalizedDateOfBirth) return 0;

  const dob = new Date(normalizedDateOfBirth);
  const today = new Date();

  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }

  return Math.max(age, 0);
}

export function normalizeProfileInput(profile = {}) {
  const currentWeightKg = roundToTwoDecimals(
    toFiniteNumber(
      profile.currentWeightKg ?? profile.weightKg ?? profile.currentKg
    )
  );
  const targetWeightCandidate =
    profile.targetWeightKg ?? profile.goalWeightKg ?? profile.targetKg;
  const targetWeightKg = roundToTwoDecimals(
    toFiniteNumber(targetWeightCandidate, currentWeightKg)
  );
  const preferredName = normalizeText(
    profile.preferredName ?? profile.displayName ?? profile.name
  ).slice(0, 120);

  return {
    preferredName,
    displayName: preferredName,
    dateOfBirth: normalizeDateOfBirthValue(profile.dateOfBirth),
    sex: normalizeSexValue(profile.sex),
    heightCm: roundToTwoDecimals(toFiniteNumber(profile.heightCm)),
    currentWeightKg,
    targetWeightKg: targetWeightKg || currentWeightKg,
    activityLevel: normalizeActivityLevelValue(profile.activityLevel),
    goal: normalizeProfileGoalValue(profile.goal),
    weightKg: currentWeightKg,
    goalWeightKg: targetWeightKg || currentWeightKg,
  };
}

export function validateProfileInput(profile = {}) {
  const normalizedProfile = normalizeProfileInput(profile);
  const errors = {};
  const age = getAgeFromDateOfBirth(normalizedProfile.dateOfBirth);

  if (!normalizedProfile.dateOfBirth) {
    errors.dateOfBirth = 'Add your birth date before continuing.';
  } else if (age < PROFILE_LIMITS.minAgeYears) {
    errors.dateOfBirth = `You must be at least ${PROFILE_LIMITS.minAgeYears} years old.`;
  } else if (age > PROFILE_LIMITS.maxAgeYears) {
    errors.dateOfBirth = 'Enter a valid birth date.';
  }

  if (!PROFILE_LIMITS.allowedSexValues.includes(normalizedProfile.sex)) {
    errors.sex = 'Select a valid gender option.';
  }

  if (
    normalizedProfile.heightCm < PROFILE_LIMITS.minHeightCm ||
    normalizedProfile.heightCm > PROFILE_LIMITS.maxHeightCm
  ) {
    errors.heightCm = `Height must be between ${PROFILE_LIMITS.minHeightCm} cm and ${PROFILE_LIMITS.maxHeightCm} cm.`;
  }

  if (
    normalizedProfile.currentWeightKg < PROFILE_LIMITS.minWeightKg ||
    normalizedProfile.currentWeightKg > PROFILE_LIMITS.maxWeightKg
  ) {
    errors.currentWeightKg = `Current weight must be between ${PROFILE_LIMITS.minWeightKg} kg and ${PROFILE_LIMITS.maxWeightKg} kg.`;
  }

  if (
    normalizedProfile.targetWeightKg < PROFILE_LIMITS.minWeightKg ||
    normalizedProfile.targetWeightKg > PROFILE_LIMITS.maxWeightKg
  ) {
    errors.targetWeightKg = `Target weight must be between ${PROFILE_LIMITS.minWeightKg} kg and ${PROFILE_LIMITS.maxWeightKg} kg.`;
  }

  if (
    !PROFILE_LIMITS.allowedActivityLevels.includes(
      normalizedProfile.activityLevel
    )
  ) {
    errors.activityLevel = 'Select a valid activity level.';
  }

  if (!PROFILE_LIMITS.allowedGoalValues.includes(normalizedProfile.goal)) {
    errors.goal = 'Select a valid goal.';
  } else {
    const goalAlignmentMessage = getGoalWeightAlignmentMessage(normalizedProfile);

    if (goalAlignmentMessage) {
      errors.goal = goalAlignmentMessage;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    firstError: Object.values(errors)[0] || '',
    normalizedProfile,
  };
}

export function sanitizeProfileForWrite(profile = {}) {
  const validation = validateProfileInput(profile);

  if (!validation.isValid) {
    throw new Error(validation.firstError || 'Profile information is invalid.');
  }

  const normalizedProfile = validation.normalizedProfile;

  const sanitizedProfile = {
    dateOfBirth: normalizedProfile.dateOfBirth,
    sex: normalizedProfile.sex,
    heightCm: clampNumber(
      normalizedProfile.heightCm,
      PROFILE_LIMITS.minHeightCm,
      PROFILE_LIMITS.maxHeightCm
    ),
    currentWeightKg: clampNumber(
      normalizedProfile.currentWeightKg,
      PROFILE_LIMITS.minWeightKg,
      PROFILE_LIMITS.maxWeightKg
    ),
    targetWeightKg: clampNumber(
      normalizedProfile.targetWeightKg,
      PROFILE_LIMITS.minWeightKg,
      PROFILE_LIMITS.maxWeightKg
    ),
    activityLevel: normalizedProfile.activityLevel,
    goal: normalizedProfile.goal,
    weightKg: clampNumber(
      normalizedProfile.weightKg,
      PROFILE_LIMITS.minWeightKg,
      PROFILE_LIMITS.maxWeightKg
    ),
    goalWeightKg: clampNumber(
      normalizedProfile.goalWeightKg,
      PROFILE_LIMITS.minWeightKg,
      PROFILE_LIMITS.maxWeightKg
    ),
  };

  if (normalizedProfile.preferredName) {
    sanitizedProfile.preferredName = normalizedProfile.preferredName;
    sanitizedProfile.displayName = normalizedProfile.preferredName;
  }

  return sanitizedProfile;
}


export function calculateBmr(profile) {
  return computeEngineBmr(normalizeProfileInput(profile));
}

export function getActivityMultiplier(activityLevel) {
  return getEngineActivityMultiplier(activityLevel);
}

export function calculateTdee(profile) {
  return computeEngineTdee(normalizeProfileInput(profile));
}
