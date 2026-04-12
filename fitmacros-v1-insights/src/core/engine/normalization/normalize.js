import { normalizeGoalValue } from '../../../domain/goals';

function toFiniteNumber(value, fallback = 0) {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return fallback;
  }

  return numericValue;
}

function roundToTwoDecimals(value) {
  return Math.round(toFiniteNumber(value) * 100) / 100;
}

function normalizeText(value, fallback = '') {
  return String(value ?? fallback).trim();
}

export function normalizeEngineSexValue(value, fallback = 'male') {
  const normalizedValue = normalizeText(value, fallback).toLowerCase();
  return normalizedValue === 'female' ? 'female' : 'male';
}

export function normalizeEngineActivityLevelValue(value, fallback = 'moderate') {
  const normalizedValue = normalizeText(value, fallback).toLowerCase();

  switch (normalizedValue) {
    case 'sedentary':
    case 'light':
    case 'moderate':
    case 'active':
    case 'very_active':
      return normalizedValue;
    default:
      return fallback;
  }
}

export function normalizeEngineDateOfBirthValue(value) {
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

export function getEngineAgeFromDateOfBirth(dateOfBirth) {
  const normalizedDateOfBirth = normalizeEngineDateOfBirthValue(dateOfBirth);

  if (!normalizedDateOfBirth) {
    return 0;
  }

  const dob = new Date(normalizedDateOfBirth);
  const today = new Date();

  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age -= 1;
  }

  return Math.max(age, 0);
}

export function normalizeEngineProfileInput(profile = {}) {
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
    dateOfBirth: normalizeEngineDateOfBirthValue(profile.dateOfBirth),
    age: Math.max(Math.round(toFiniteNumber(profile.age, 0)), 0),
    sex: normalizeEngineSexValue(profile.sex),
    heightCm: roundToTwoDecimals(toFiniteNumber(profile.heightCm)),
    currentWeightKg,
    targetWeightKg: targetWeightKg || currentWeightKg,
    activityLevel: normalizeEngineActivityLevelValue(profile.activityLevel),
    goal: normalizeGoalValue(profile.goal),
    weightKg: currentWeightKg,
    goalWeightKg: targetWeightKg || currentWeightKg,
  };
}

export function normalizeEngineTargetInput(target = null) {
  if (!target) {
    return null;
  }

  return {
    ...target,
    goal: normalizeGoalValue(target.goal),
    kcal: Math.max(Math.round(toFiniteNumber(target.kcal, 0)), 0),
    proteinG: Math.max(Math.round(toFiniteNumber(target.proteinG, 0)), 0),
    carbsG: Math.max(Math.round(toFiniteNumber(target.carbsG, 0)), 0),
    fatG: Math.max(Math.round(toFiniteNumber(target.fatG, 0)), 0),
    source: normalizeText(target.source) || null,
    effectiveDate: normalizeText(target.effectiveDate) || null,
  };
}
