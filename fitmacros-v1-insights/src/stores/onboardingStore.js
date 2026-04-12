import { create } from 'zustand';
import {
  safeReadStoredJson,
  safeRemoveStoredValue,
  safeWriteStoredJson,
} from '../lib/runtime/storageGuards';
import {
  isValidOnboardingDraftPayload,
  sanitizeOnboardingDraftPayload,
} from '../lib/runtime/stateValidation';
import { safeSetStoreState } from '../lib/stores/storeSafety';
import {
  getLatestOnboardingReport,
  getOnboardingReport,
} from '../lib/firebase/onboardingRepo';
import { getUserFacingNetworkMessage } from '../lib/network/networkErrors';
import { reportError } from '../lib/observability/errorReporter';

const STORAGE_KEY = 'fitmacros-onboarding-draft-v1';

const EMPTY_PROFILE_DRAFT = Object.freeze({
  name: '',
  dateOfBirth: '',
  sex: 'male',
  heightCm: '',
  currentWeightKg: '',
  targetWeightKg: '',
  activityLevel: 'moderate',
  goal: 'maintain',
});

const EMPTY_TARGET_DRAFT = Object.freeze({
  kcal: '',
  proteinG: '',
  carbsG: '',
  fatG: '',
  proteinMode: '',
  carbsMode: '',
  fatMode: '',
});

function readStoredDraft() {
  return safeReadStoredJson(STORAGE_KEY, {
    fallback: null,
    sanitize: sanitizeOnboardingDraftPayload,
    validate: isValidOnboardingDraftPayload,
    context: {
      storeName: 'onboardingStore',
    },
  });
}

function writeStoredDraft(nextValue) {
  safeWriteStoredJson(STORAGE_KEY, nextValue, {
    context: {
      storeName: 'onboardingStore',
    },
  });
}

function clearStoredDraft() {
  safeRemoveStoredValue(STORAGE_KEY, {
    context: {
      storeName: 'onboardingStore',
    },
  });
}

function buildPersistedSlice(state) {
  return {
    onboardingStep: state.onboardingStep,
    onboardingDraftProfile: state.onboardingDraftProfile,
    onboardingDraftTargets: state.onboardingDraftTargets,
    onboardingIntroSeen: state.onboardingIntroSeen,
    onboardingReportRecordId: state.onboardingReportRecordId,
    onboardingCompletedAt: state.onboardingCompletedAt,
  };
}

const persistedDraft = readStoredDraft();

export const useOnboardingStore = create((set, get) => ({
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

  hydrateDrafts: ({ profile, targets }) => {
    safeSetStoreState(
      set,
      {
        onboardingDraftProfile: {
          ...EMPTY_PROFILE_DRAFT,
          ...profile,
        },
        onboardingDraftTargets: {
          ...EMPTY_TARGET_DRAFT,
          ...targets,
        },
      },
      {
        storeName: 'onboardingStore',
        actionName: 'hydrate_drafts',
      }
    );

    writeStoredDraft(buildPersistedSlice(get()));
  },

  setOnboardingStep: (step) => {
    safeSetStoreState(
      set,
      { onboardingStep: Math.max(Number(step || 0), 0) },
      {
        storeName: 'onboardingStore',
        actionName: 'set_step',
      }
    );

    writeStoredDraft(buildPersistedSlice(get()));
  },

  nextOnboardingStep: () => {
    safeSetStoreState(
      set,
      (state) => ({ onboardingStep: state.onboardingStep + 1 }),
      {
        storeName: 'onboardingStore',
        actionName: 'next_step',
      }
    );

    writeStoredDraft(buildPersistedSlice(get()));
  },

  previousOnboardingStep: () => {
    safeSetStoreState(
      set,
      (state) => ({ onboardingStep: Math.max(state.onboardingStep - 1, 0) }),
      {
        storeName: 'onboardingStore',
        actionName: 'previous_step',
      }
    );

    writeStoredDraft(buildPersistedSlice(get()));
  },

  updateDraftProfile: (patch) => {
    safeSetStoreState(
      set,
      (state) => ({
        onboardingDraftProfile: {
          ...state.onboardingDraftProfile,
          ...patch,
        },
      }),
      {
        storeName: 'onboardingStore',
        actionName: 'update_profile_draft',
      }
    );

    writeStoredDraft(buildPersistedSlice(get()));
  },

  updateDraftTargets: (patch) => {
    safeSetStoreState(
      set,
      (state) => ({
        onboardingDraftTargets: {
          ...state.onboardingDraftTargets,
          ...patch,
        },
      }),
      {
        storeName: 'onboardingStore',
        actionName: 'update_target_draft',
      }
    );

    writeStoredDraft(buildPersistedSlice(get()));
  },

  markIntroSeen: () => {
    safeSetStoreState(
      set,
      { onboardingIntroSeen: true },
      {
        storeName: 'onboardingStore',
        actionName: 'mark_intro_seen',
      }
    );
    writeStoredDraft(buildPersistedSlice(get()));
  },

  setOnboardingCompletionMeta: ({ reportRecordId = '', completedAt = '' }) => {
    safeSetStoreState(
      set,
      {
        onboardingReportRecordId: reportRecordId,
        onboardingCompletedAt: completedAt,
      },
      {
        storeName: 'onboardingStore',
        actionName: 'set_completion_meta',
      }
    );
    writeStoredDraft(buildPersistedSlice(get()));
  },

  setOnboardingReportLocal: (report) =>
    safeSetStoreState(
      set,
      { onboardingReport: report || null },
      {
        storeName: 'onboardingStore',
        actionName: 'set_report_local',
      }
    ),

  loadOnboardingReport: async (uid, reportId = '') => {
    if (!uid) {
      return null;
    }

    safeSetStoreState(
      set,
      { onboardingReportLoading: true, onboardingReportError: '' },
      {
        storeName: 'onboardingStore',
        actionName: 'load_report_start',
      }
    );

    try {
      const report = reportId
        ? await getOnboardingReport(uid, reportId)
        : await getLatestOnboardingReport(uid);

      safeSetStoreState(
        set,
        {
          onboardingReport: report,
          onboardingReportLoading: false,
          onboardingReportError: '',
        },
        {
          storeName: 'onboardingStore',
          actionName: 'load_report_success',
        }
      );

      return report;
    } catch (error) {
      reportError(error, {
        area: 'onboarding',
        action: 'load_onboarding_report',
      });

      safeSetStoreState(
        set,
        {
          onboardingReportLoading: false,
          onboardingReportError: getUserFacingNetworkMessage(
            error,
            'Unable to load your onboarding report right now.'
          ),
        },
        {
          storeName: 'onboardingStore',
          actionName: 'load_report_failure',
        }
      );

      return null;
    }
  },

  resetOnboardingDraft: () => {
    clearStoredDraft();
    safeSetStoreState(
      set,
      {
        onboardingStep: 0,
        onboardingDraftProfile: { ...EMPTY_PROFILE_DRAFT },
        onboardingDraftTargets: { ...EMPTY_TARGET_DRAFT },
        onboardingIntroSeen: false,
        onboardingReportRecordId: '',
        onboardingCompletedAt: '',
      },
      {
        storeName: 'onboardingStore',
        actionName: 'reset_draft',
      }
    );
  },
}));


export function resetOnboardingStoreToSafeState() {
  useOnboardingStore.getState().resetOnboardingDraft();
}
