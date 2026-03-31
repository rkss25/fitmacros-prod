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

  return {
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

  return {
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
}

export function calculateBmr(profile) {
  const normalizedProfile = normalizeProfileInput(profile);
  const weight = toFiniteNumber(
    normalizedProfile.currentWeightKg || normalizedProfile.weightKg
  );
  const height = toFiniteNumber(normalizedProfile.heightCm);
  const age = getAgeFromDateOfBirth(normalizedProfile.dateOfBirth);

  if (!weight || !height || !age) return 0;

  if (normalizedProfile.sex === 'female') {
    return Math.round(10 * weight + 6.25 * height - 5 * age - 161);
  }

  return Math.round(10 * weight + 6.25 * height - 5 * age + 5);
}

export function getActivityMultiplier(activityLevel) {
  switch (normalizeActivityLevelValue(activityLevel, 'moderate')) {
    case 'sedentary':
      return 1.2;
    case 'light':
      return 1.375;
    case 'moderate':
      return 1.55;
    case 'active':
      return 1.725;
    case 'very_active':
      return 1.9;
    default:
      return 1.55;
  }
}

export function calculateTdee(profile) {
  const bmr = calculateBmr(profile);
  return Math.max(
    Math.round(bmr * getActivityMultiplier(profile?.activityLevel)),
    0
  );
}
