const THEME_VALUES = new Set(['system', 'light', 'dark']);
const ACCENT_VALUES = new Set(['green', 'blue', 'pink', 'breakfast', 'lunch', 'dinner']);
const SEX_VALUES = new Set(['male', 'female']);
const ACTIVITY_VALUES = new Set([
  'sedentary',
  'light',
  'moderate',
  'active',
  'very_active',
]);
const GOAL_VALUES = new Set(['lose', 'maintain', 'gain']);

export function normalizeText(value, fallback = '') {
  return String(value ?? fallback).trim();
}

export function normalizeBoolean(value, fallback = false) {
  if (typeof value === 'boolean') {
    return value;
  }

  const normalized = normalizeText(value).toLowerCase();

  if (['true', '1', 'yes', 'on'].includes(normalized)) {
    return true;
  }

  if (['false', '0', 'no', 'off'].includes(normalized)) {
    return false;
  }

  return fallback;
}

export function isValidTheme(value) {
  return THEME_VALUES.has(normalizeText(value).toLowerCase());
}

export function isValidAccent(value) {
  return ACCENT_VALUES.has(normalizeText(value).toLowerCase());
}

export function sanitizeOnboardingDraftPayload(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return null;
  }

  const profile =
    value.onboardingDraftProfile && typeof value.onboardingDraftProfile === 'object'
      ? value.onboardingDraftProfile
      : {};
  const targets =
    value.onboardingDraftTargets && typeof value.onboardingDraftTargets === 'object'
      ? value.onboardingDraftTargets
      : {};

  return {
    onboardingStep: Math.max(0, Number.parseInt(String(value.onboardingStep ?? 0), 10) || 0),
    onboardingDraftProfile: {
      name: normalizeText(profile.name),
      dateOfBirth: normalizeText(profile.dateOfBirth),
      sex: SEX_VALUES.has(normalizeText(profile.sex).toLowerCase())
        ? normalizeText(profile.sex).toLowerCase()
        : 'male',
      heightCm: normalizeText(profile.heightCm),
      currentWeightKg: normalizeText(profile.currentWeightKg),
      targetWeightKg: normalizeText(profile.targetWeightKg),
      activityLevel: ACTIVITY_VALUES.has(normalizeText(profile.activityLevel).toLowerCase())
        ? normalizeText(profile.activityLevel).toLowerCase()
        : 'moderate',
      goal: GOAL_VALUES.has(normalizeText(profile.goal).toLowerCase())
        ? normalizeText(profile.goal).toLowerCase()
        : 'maintain',
    },
    onboardingDraftTargets: {
      kcal: normalizeText(targets.kcal),
      proteinG: normalizeText(targets.proteinG),
      carbsG: normalizeText(targets.carbsG),
      fatG: normalizeText(targets.fatG),
      proteinMode: normalizeText(targets.proteinMode),
      carbsMode: normalizeText(targets.carbsMode),
      fatMode: normalizeText(targets.fatMode),
    },
    onboardingIntroSeen: normalizeBoolean(value.onboardingIntroSeen),
    onboardingReportRecordId: normalizeText(value.onboardingReportRecordId),
    onboardingCompletedAt: normalizeText(value.onboardingCompletedAt),
  };
}

export function isValidOnboardingDraftPayload(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }

  return (
    Number.isInteger(value.onboardingStep) &&
    value.onboardingStep >= 0 &&
    value.onboardingDraftProfile &&
    typeof value.onboardingDraftProfile === 'object' &&
    !Array.isArray(value.onboardingDraftProfile) &&
    value.onboardingDraftTargets &&
    typeof value.onboardingDraftTargets === 'object' &&
    !Array.isArray(value.onboardingDraftTargets) &&
    typeof value.onboardingIntroSeen === 'boolean' &&
    typeof value.onboardingReportRecordId === 'string' &&
    typeof value.onboardingCompletedAt === 'string'
  );
}

export function validateBootstrapPayload(payload) {
  if (!payload || typeof payload !== 'object') {
    return {
      valid: false,
      reason: 'Bootstrap payload was missing.',
      reasonCode: 'bootstrap_payload_invalid',
    };
  }

  const checks = [
    {
      valid:
        payload.profile == null ||
        (typeof payload.profile === 'object' && !Array.isArray(payload.profile)),
      reason: 'Profile payload was invalid.',
    },
    {
      valid:
        payload.target == null ||
        (typeof payload.target === 'object' && !Array.isArray(payload.target)),
      reason: 'Target payload was invalid.',
    },
    {
      valid: Array.isArray(payload.templates),
      reason: 'Templates payload must be an array.',
    },
    {
      valid:
        payload.daySummary == null ||
        (typeof payload.daySummary === 'object' && !Array.isArray(payload.daySummary)),
      reason: 'Day summary payload was invalid.',
    },
    {
      valid: Array.isArray(payload.dayEntries),
      reason: 'Day entries payload must be an array.',
    },
  ];

  const failedCheck = checks.find((check) => !check.valid);

  if (failedCheck) {
    return {
      valid: false,
      reason: failedCheck.reason,
      reasonCode: 'bootstrap_payload_invalid',
    };
  }

  return { valid: true, reason: '', reasonCode: '' };
}
