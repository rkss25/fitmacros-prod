import { normalizeProfileInput } from './profile';
import { normalizeTarget } from './targets';

function toFiniteNumber(value, fallback = 0) {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : fallback;
}

export function sanitizeOnboardingRecordForWrite(record = {}) {
  const safeProfile = normalizeProfileInput({
    sex: record.sex,
    dateOfBirth: record.dateOfBirth,
    heightCm: record.heightCm,
    currentWeightKg: record.currentWeightKg,
    targetWeightKg: record.targetWeightKg,
    activityLevel: record.activityLevel,
    goal: record.goal,
  });

  const safeTarget = normalizeTarget({
    kcal: record.kcal,
    proteinG: record.proteinG,
    carbsG: record.carbsG,
    fatG: record.fatG,
    goal: safeProfile.goal,
    currentWeightKg: safeProfile.currentWeightKg,
    targetWeightKg: safeProfile.targetWeightKg,
  });

  return {
    startDate: String(record.startDate || '').trim(),
    displayName: String(record.displayName || record.name || '').trim().slice(0, 120),
    sex: safeProfile.sex,
    dateOfBirth: safeProfile.dateOfBirth,
    heightCm: safeProfile.heightCm,
    currentWeightKg: safeProfile.currentWeightKg,
    targetWeightKg: safeProfile.targetWeightKg,
    activityLevel: safeProfile.activityLevel,
    goal: safeProfile.goal,
    age: toFiniteNumber(record.age),
    bmr: toFiniteNumber(record.bmr),
    tdee: toFiniteNumber(record.tdee),
    kcal: safeTarget.kcal,
    proteinG: safeTarget.proteinG,
    carbsG: safeTarget.carbsG,
    fatG: safeTarget.fatG,
  };
}

export function normalizeOnboardingRecord(record = null) {
  if (!record || typeof record !== 'object') {
    return null;
  }

  return sanitizeOnboardingRecordForWrite(record);
}
