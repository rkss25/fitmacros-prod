import { ACTIVITY_MULTIPLIERS } from '../governance/thresholds';
import {
  getEngineAgeFromDateOfBirth,
  normalizeEngineActivityLevelValue,
  normalizeEngineProfileInput,
  normalizeEngineSexValue,
} from '../normalization/normalize';

export function getEngineActivityMultiplier(activityLevel) {
  return (
    ACTIVITY_MULTIPLIERS[
      normalizeEngineActivityLevelValue(activityLevel, 'moderate')
    ] || ACTIVITY_MULTIPLIERS.moderate
  );
}

export function computeEngineBmr(profile = {}) {
  const normalizedProfile = normalizeEngineProfileInput(profile);
  const weightKg = Number(normalizedProfile.currentWeightKg || 0);
  const heightCm = Number(normalizedProfile.heightCm || 0);
  const age =
    Number(normalizedProfile.age || 0) ||
    getEngineAgeFromDateOfBirth(normalizedProfile.dateOfBirth);

  if (!weightKg || !heightCm || !age) {
    return null;
  }

  if (normalizeEngineSexValue(normalizedProfile.sex) === 'female') {
    return Math.round(10 * weightKg + 6.25 * heightCm - 5 * age - 161);
  }

  return Math.round(10 * weightKg + 6.25 * heightCm - 5 * age + 5);
}

export function computeEngineTdee(profile = {}) {
  const bmr = computeEngineBmr(profile);

  if (bmr === null) {
    return null;
  }

  return Math.round(bmr * getEngineActivityMultiplier(profile?.activityLevel));
}

export function computeEnginePhysiology(profile = {}) {
  const normalizedProfile = normalizeEngineProfileInput(profile);
  const age =
    Number(normalizedProfile.age || 0) ||
    getEngineAgeFromDateOfBirth(normalizedProfile.dateOfBirth);
  const bmr = computeEngineBmr(normalizedProfile);
  const activityMultiplier = getEngineActivityMultiplier(
    normalizedProfile.activityLevel
  );

  return {
    age: age || null,
    bmr,
    tdee: bmr === null ? null : Math.round(bmr * activityMultiplier),
    activityMultiplier,
  };
}
