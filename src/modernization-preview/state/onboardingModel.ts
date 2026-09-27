import type { PreviewOnboardingDraft } from './types';

export const PREVIEW_ONBOARDING_STEP_KEYS = [
  'name',
  'gender',
  'dateOfBirth',
  'heightCm',
  'currentWeightKg',
  'targetWeightKg',
  'goal',
  'activityLevel',
  'personalizing',
  'recommendedPlan',
  'savingPlan',
  'welcome',
] as const;

export type PreviewOnboardingStepKey = (typeof PREVIEW_ONBOARDING_STEP_KEYS)[number];

function parseNumberLikeProduction(value: string, fallback = 0) {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : fallback;
}

/** Mirrors the current production onboarding goal inference without importing production state or services. */
export function inferPreviewGoalFromWeights(currentWeightKg: string, targetWeightKg: string): PreviewOnboardingDraft['goal'] {
  const current = parseNumberLikeProduction(currentWeightKg, 70);
  const target = parseNumberLikeProduction(targetWeightKg, current);
  const thresholdKg = 0.5;

  if (target < current - thresholdKg) return 'cut';
  if (target > current + thresholdKg) return 'gain';
  return 'maintain';
}

/** Returns the current production validation message for the equivalent Preview onboarding step. */
export function validatePreviewOnboardingStep(step: number, draft: PreviewOnboardingDraft): string | null {
  const key = PREVIEW_ONBOARDING_STEP_KEYS[step];
  switch (key) {
    case 'name':
      return String(draft.name || '').trim() ? null : 'Enter your name.';
    case 'gender':
      return draft.gender ? null : 'Select your gender.';
    case 'dateOfBirth':
      return draft.dateOfBirth ? null : 'Set your birth date.';
    case 'heightCm':
      return parseNumberLikeProduction(draft.heightCm) ? null : 'Set your height.';
    case 'currentWeightKg':
      return parseNumberLikeProduction(draft.currentWeightKg) ? null : 'Set your current weight.';
    case 'targetWeightKg':
      return parseNumberLikeProduction(draft.targetWeightKg) ? null : 'Set your target weight.';
    case 'goal':
      return draft.goal ? null : 'Select your goal.';
    case 'activityLevel':
      return draft.activityLevel ? null : 'Choose your activity level.';
    default:
      return null;
  }
}
