import {
  safeReadStoredJson,
  safeRemoveStoredValue,
  safeWriteStoredJson,
} from '../lib/runtime/storageGuards';
import {
  isValidOnboardingDraftPayload,
  sanitizeOnboardingDraftPayload,
} from '../lib/runtime/stateValidation';

export const ONBOARDING_STORAGE_KEY = 'fitmacros-onboarding-draft-v1';

export const EMPTY_PROFILE_DRAFT = Object.freeze({
  name: '',
  dateOfBirth: '',
  sex: 'male',
  heightCm: '',
  currentWeightKg: '',
  targetWeightKg: '',
  activityLevel: 'moderate',
  goal: 'maintain',
});

export const EMPTY_TARGET_DRAFT = Object.freeze({
  kcal: '',
  proteinG: '',
  carbsG: '',
  fatG: '',
  proteinMode: '',
  carbsMode: '',
  fatMode: '',
});

export function readStoredDraft() {
  return safeReadStoredJson(ONBOARDING_STORAGE_KEY, {
    fallback: null,
    sanitize: sanitizeOnboardingDraftPayload,
    validate: isValidOnboardingDraftPayload,
    context: {
      storeName: 'onboardingStore',
    },
  });
}

export function writeStoredDraft(nextValue) {
  safeWriteStoredJson(ONBOARDING_STORAGE_KEY, nextValue, {
    context: {
      storeName: 'onboardingStore',
    },
  });
}

export function clearStoredDraft() {
  safeRemoveStoredValue(ONBOARDING_STORAGE_KEY, {
    context: {
      storeName: 'onboardingStore',
    },
  });
}

export function buildPersistedSlice(state) {
  return {
    onboardingStep: state.onboardingStep,
    onboardingDraftProfile: state.onboardingDraftProfile,
    onboardingDraftTargets: state.onboardingDraftTargets,
    onboardingIntroSeen: state.onboardingIntroSeen,
    onboardingReportRecordId: state.onboardingReportRecordId,
    onboardingCompletedAt: state.onboardingCompletedAt,
  };
}

export function buildInitialOnboardingState(persistedDraft = readStoredDraft()) {
  return {
    onboardingStep: Number(persistedDraft?.onboardingStep || 0),
    onboardingDraftProfile: {
      ...EMPTY_PROFILE_DRAFT,
      ...(persistedDraft?.onboardingDraftProfile || {}),
    },
    onboardingDraftTargets: {
      ...EMPTY_TARGET_DRAFT,
      ...(persistedDraft?.onboardingDraftTargets || {}),
    },
    onboardingIntroSeen: Boolean(persistedDraft?.onboardingIntroSeen),
    onboardingReportRecordId: persistedDraft?.onboardingReportRecordId || '',
    onboardingCompletedAt: persistedDraft?.onboardingCompletedAt || '',
    onboardingReport: null,
    onboardingReportLoading: false,
    onboardingReportError: '',
  };
}
