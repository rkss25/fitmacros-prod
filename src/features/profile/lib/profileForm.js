import { getTodayKey } from '../../../lib/utils/date';
import {
  calculateBmr,
  calculateTdee,
  getAgeFromDateOfBirth,
  normalizeActivityLevelValue,
  normalizeProfileGoalValue,
  normalizeProfileInput,
  normalizeSexValue,
  sanitizeProfileForWrite,
  validateProfileInput,
} from '../../../domain/profile';
import {
  getRecommendedMacroTarget,
  normalizeTarget,
  sanitizeTargetForWrite,
  validateTargetInput,
} from '../../../domain/targets';

function toInputString(value) {
  if (value === null || value === undefined) return '';
  return String(value);
}

function normalizeText(value) {
  return String(value || '').trim();
}

function getCurrentWeightValue(source = {}) {
  return source.currentWeightKg ?? source.weightKg ?? source.currentKg ?? '';
}

function getTargetWeightValue(source = {}) {
  return source.targetWeightKg ?? source.goalWeightKg ?? source.targetKg ?? '';
}

function getProfileDraft(infoForm = {}) {
  const preferredName = infoForm.preferredName ?? infoForm.displayName;

  return {
    preferredName,
    displayName: preferredName,
    dateOfBirth: infoForm.dateOfBirth,
    sex: infoForm.sex,
    heightCm: infoForm.heightCm,
    currentWeightKg: getCurrentWeightValue(infoForm),
    targetWeightKg: getTargetWeightValue(infoForm),
    activityLevel: infoForm.activityLevel,
    goal: infoForm.goal,
  };
}

function normalizeInfoForm(form) {
  const normalizedProfile = normalizeProfileInput(getProfileDraft(form));
  const displayName = normalizeText(
    form.preferredName || form.displayName || normalizedProfile.preferredName
  );
  const normalizedForm = {
    dateOfBirth:
      normalizedProfile.dateOfBirth || normalizeText(form.dateOfBirth),
    sex: normalizeSexValue(form.sex || normalizedProfile.sex),
    heightCm:
      form.heightCm === '' ||
      form.heightCm === null ||
      form.heightCm === undefined
        ? ''
        : toInputString(normalizedProfile.heightCm),
    currentWeightKg:
      getCurrentWeightValue(form) === '' ||
      getCurrentWeightValue(form) === null ||
      getCurrentWeightValue(form) === undefined
        ? ''
        : toInputString(normalizedProfile.currentWeightKg),
    targetWeightKg:
      getTargetWeightValue(form) === '' ||
      getTargetWeightValue(form) === null ||
      getTargetWeightValue(form) === undefined
        ? ''
        : toInputString(normalizedProfile.targetWeightKg),
    activityLevel: normalizeActivityLevelValue(
      form.activityLevel || normalizedProfile.activityLevel
    ),
    goal: normalizeProfileGoalValue(form.goal || normalizedProfile.goal),
  };

  if (displayName) {
    normalizedForm.displayName = displayName;
  }

  return normalizedForm;
}

function normalizeMacroForm(form) {
  const hasAnyValue = ['kcal', 'proteinG', 'carbsG', 'fatG'].some(
    (key) => form[key] !== '' && form[key] !== null && form[key] !== undefined
  );
  const normalizedTarget = normalizeTarget(form);

  if (!hasAnyValue) {
    return {
      kcal: '',
      proteinG: '',
      carbsG: '',
      fatG: '',
    };
  }

  return {
    kcal: toInputString(normalizedTarget?.kcal ?? ''),
    proteinG: toInputString(normalizedTarget?.proteinG ?? ''),
    carbsG: toInputString(normalizedTarget?.carbsG ?? ''),
    fatG: toInputString(normalizedTarget?.fatG ?? ''),
  };
}

export function buildInfoForm(savedProfile = {}) {
  return normalizeInfoForm({
    displayName: savedProfile.preferredName || savedProfile.displayName || '',
    dateOfBirth: savedProfile.dateOfBirth || '',
    sex: savedProfile.sex || 'male',
    heightCm: savedProfile.heightCm || '',
    currentWeightKg: getCurrentWeightValue(savedProfile),
    targetWeightKg: getTargetWeightValue(savedProfile),
    activityLevel: savedProfile.activityLevel || 'moderate',
    goal: savedProfile.goal || 'maintain',
  });
}

export function buildMacroForm(activeTarget = null) {
  if (!activeTarget) {
    return normalizeMacroForm({
      kcal: '',
      proteinG: '',
      carbsG: '',
      fatG: '',
    });
  }

  return normalizeMacroForm({
    kcal: activeTarget.kcal || '',
    proteinG: activeTarget.proteinG || '',
    carbsG: activeTarget.carbsG || '',
    fatG: activeTarget.fatG || '',
  });
}

export function buildRecommendedMacroForm(derived, options = {}) {
  const useDefaults = Boolean(options.useDefaults);

  if (!useDefaults) {
    return normalizeMacroForm({
      kcal: '',
      proteinG: '',
      carbsG: '',
      fatG: '',
    });
  }

  return normalizeMacroForm({
    kcal: derived?.recommendations?.kcal || '',
    proteinG: derived?.recommendations?.proteinG || '',
    carbsG: derived?.recommendations?.carbsG || '',
    fatG: derived?.recommendations?.fatG || '',
  });
}

export function buildProfilePayload(infoForm) {
  return sanitizeProfileForWrite(getProfileDraft(infoForm));
}

export function buildTargetPayload(macroForm, infoForm) {
  const safeProfile = sanitizeProfileForWrite(getProfileDraft(infoForm));

  return sanitizeTargetForWrite({
    kcal: macroForm.kcal,
    proteinG: macroForm.proteinG,
    carbsG: macroForm.carbsG,
    fatG: macroForm.fatG,
    goal: safeProfile.goal,
    currentWeightKg: safeProfile.currentWeightKg,
    targetWeightKg: safeProfile.targetWeightKg,
    effectiveFromDayKey: getTodayKey(),
  });
}

export function getProfileDerivedData(infoForm) {
  const normalized = normalizeProfileInput(getProfileDraft(infoForm));
  const age = getAgeFromDateOfBirth(normalized.dateOfBirth);
  const bmr = calculateBmr(normalized);
  const tdee = calculateTdee(normalized);
  const recommendations = getRecommendedMacroTarget(normalized) || {
    kcal: 0,
    proteinG: 0,
    carbsG: 0,
    fatG: 0,
  };

  return {
    age,
    bmr,
    tdee,
    recommendations,
  };
}

/** @param {Record<string, unknown>} infoForm */
export function getInformationValidationMessage(infoForm) {
  const validation = validateProfileInput(getProfileDraft(infoForm));

  return validation.firstError;
}

/**
 * @param {Record<string, unknown>} macroForm
 * @param {Record<string, unknown> | null} infoForm
 */
export function getMacroValidationMessage(macroForm, infoForm = null) {
  if (infoForm) {
    const profileValidation = validateProfileInput(getProfileDraft(infoForm));

    if (!profileValidation.isValid) {
      return (
        profileValidation.firstError ||
        'Complete your information before saving macros.'
      );
    }

    const validation = validateTargetInput({
      kcal: macroForm.kcal,
      proteinG: macroForm.proteinG,
      carbsG: macroForm.carbsG,
      fatG: macroForm.fatG,
      goal: profileValidation.normalizedProfile.goal,
      currentWeightKg: profileValidation.normalizedProfile.currentWeightKg,
      targetWeightKg: profileValidation.normalizedProfile.targetWeightKg,
    });

    return validation.firstError;
  }

  const validation = validateTargetInput({
    kcal: macroForm.kcal,
    proteinG: macroForm.proteinG,
    carbsG: macroForm.carbsG,
    fatG: macroForm.fatG,
    goal: 'maintain',
  });

  return validation.firstError;
}

export function hasInformationChanges(infoForm, savedProfile = {}) {
  const normalizedCurrent = normalizeProfileInput(getProfileDraft(infoForm));
  const normalizedSaved = normalizeProfileInput(buildInfoForm(savedProfile));

  return JSON.stringify(normalizedCurrent) !== JSON.stringify(normalizedSaved);
}

export function hasMacroChanges(macroForm, infoForm, activeTarget = null) {
  const normalizedCurrent = normalizeTarget({
    kcal: macroForm.kcal,
    proteinG: macroForm.proteinG,
    carbsG: macroForm.carbsG,
    fatG: macroForm.fatG,
    goal: normalizeProfileGoalValue(infoForm.goal),
    currentWeightKg: getCurrentWeightValue(infoForm),
    targetWeightKg: getTargetWeightValue(infoForm),
  });
  const normalizedSaved = normalizeTarget({
    kcal: activeTarget?.kcal || 0,
    proteinG: activeTarget?.proteinG || 0,
    carbsG: activeTarget?.carbsG || 0,
    fatG: activeTarget?.fatG || 0,
    goal: normalizeProfileGoalValue(infoForm.goal),
    currentWeightKg: getCurrentWeightValue(infoForm),
    targetWeightKg: getTargetWeightValue(infoForm),
  });

  return JSON.stringify(normalizedCurrent) !== JSON.stringify(normalizedSaved);
}
