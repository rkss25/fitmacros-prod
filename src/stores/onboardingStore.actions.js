import {
  buildPersistedSlice,
  clearStoredDraft,
  EMPTY_PROFILE_DRAFT,
  EMPTY_TARGET_DRAFT,
  writeStoredDraft,
} from './onboardingStore.helpers';

export function createOnboardingActions({ set, get, deps }) {
  const {
    safeSetStoreState,
    getLatestOnboardingReport,
    getOnboardingReport,
    getUserFacingNetworkMessage,
    reportError,
  } = deps;

  return {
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
  };
}
