import { create } from 'zustand';
import { getActiveTarget, saveMacroTarget } from '../lib/firebase/targetRepo';
import {
  normalizeTarget,
  normalizeTargetSource,
  TARGET_SOURCES,
} from '../domain/targets';
import { getUserFacingNetworkMessage } from '../lib/network/networkErrors';
import { reportError } from '../lib/observability/errorReporter';
import { trackEvent } from '../lib/observability/analytics';
import { analyticsEvents } from '../lib/observability/eventCatalog';
import { safeSetStoreState } from '../lib/stores/storeSafety';
import { useProfileStore } from './profileStore';
import {
  BRAIN_STRATEGY_REVIEW_TYPES,
  useBrainStrategyProgressStore,
} from './brainStrategyProgressStore';


async function persistTargetProgramPhase(uid, target = null) {
  if (!uid || !target) {
    return null;
  }

  try {
    const { saveProgramPhaseFromTarget } = await import('../lib/firebase/programPhaseRepo');
    return await saveProgramPhaseFromTarget(uid, target);
  } catch (error) {
    reportError(error, {
      area: 'program_phases',
      action: 'target_program_phase_save',
    });
    return null;
  }
}

function syncProfileActiveTarget(activeTarget = null) {
  const profileStore = useProfileStore.getState();
  const profileRecord = profileStore.profile;

  if (!profileRecord || !activeTarget) {
    return;
  }

  profileStore.setProfileLocal({
    ...profileRecord,
    activeTarget,
  });
}

export const useTargetStore = create((set) => ({
  activeTarget: null,
  targetLoading: false,
  targetSaving: false,
  targetError: '',
  targetLoadStatus: 'idle',

  clearTargetError: () =>
    safeSetStoreState(
      set,
      { targetError: '' },
      {
        storeName: 'targetStore',
        actionName: 'clear_target_error',
      }
    ),

  loadActiveTarget: async (uid, options = {}) => {
    if (!uid) return null;

    safeSetStoreState(
      set,
      { targetLoading: true, targetError: '', targetLoadStatus: 'loading' },
      {
        storeName: 'targetStore',
        actionName: 'load_active_target_start',
      }
    );

    try {
      const activeTarget = normalizeTarget(await getActiveTarget(uid));

      safeSetStoreState(
        set,
        {
          activeTarget,
          targetLoading: false,
          targetError: '',
          targetLoadStatus: activeTarget ? 'loaded' : 'missing',
        },
        {
          storeName: 'targetStore',
          actionName: 'load_active_target_success',
        }
      );

      syncProfileActiveTarget(activeTarget);

      trackEvent(analyticsEvents.targetLoaded, {
        hasTarget: Boolean(activeTarget),
        kcal: activeTarget?.kcal || 0,
      });

      return activeTarget;
    } catch (error) {
      reportError(error, {
        area: 'target',
        action: 'load_active_target',
      });

      safeSetStoreState(
        set,
        {
          targetLoading: false,
          targetError: '',
          targetLoadStatus: 'failed',
        },
        {
          storeName: 'targetStore',
          actionName: 'load_active_target_failure',
        }
      );

      if (options?.throwOnError) {
        throw error;
      }

      return null;
    }
  },

  saveTarget: async (uid, targetInput, options = {}) => {
    if (!uid) return null;

    safeSetStoreState(
      set,
      { targetSaving: true, targetError: '' },
      {
        storeName: 'targetStore',
        actionName: 'save_target_start',
      }
    );

    try {
      const source = normalizeTargetSource(
        options?.source || targetInput?.source || TARGET_SOURCES.userOverride
      );
      const saved = await saveMacroTarget(uid, {
        ...targetInput,
        source,
      });
      const normalizedTarget = normalizeTarget({
        targetId: saved.id,
        source: saved.source || source,
        goal: saved.goal,
        proteinG: saved.proteinG,
        carbsG: saved.carbsG,
        fatG: saved.fatG,
        kcal: saved.kcal,
        currentWeightKg: saved.currentWeightKg,
        targetWeightKg: saved.targetWeightKg,
        effectiveFromDayKey: saved.effectiveFromDayKey,
      });

      safeSetStoreState(
        set,
        {
          activeTarget: normalizedTarget,
          targetSaving: false,
          targetError: '',
          targetLoadStatus: 'loaded',
        },
        {
          storeName: 'targetStore',
          actionName: 'save_target_success',
        }
      );

      syncProfileActiveTarget(normalizedTarget);
      await persistTargetProgramPhase(uid, normalizedTarget);

      const reviewType = options?.reviewType || BRAIN_STRATEGY_REVIEW_TYPES.targetReview;
      if (options?.recordStrategyReview !== false) {
        useBrainStrategyProgressStore.getState().recordBrainStrategyReview(uid, {
          reviewType,
          targetId: String(options?.reviewedTargetId || saved.id).trim(),
          decision: options?.reviewDecision || 'target_saved',
        });
      }

      trackEvent(analyticsEvents.targetSaved, {
        targetId: saved.id,
        source: saved.source || source,
        goal: saved.goal,
        kcal: saved.kcal,
      });

      return saved;
    } catch (error) {
      reportError(error, {
        area: 'target',
        action: 'save_target',
      });

      trackEvent(analyticsEvents.targetSaveFailed, {
        goal: targetInput?.goal || 'unknown',
        kcal: Number(targetInput?.kcal || 0),
      });

      safeSetStoreState(
        set,
        {
          targetSaving: false,
          targetError: getUserFacingNetworkMessage(
            error,
            'Unable to save your macro target right now.'
          ),
        },
        {
          storeName: 'targetStore',
          actionName: 'save_target_failure',
        }
      );

      return null;
    }
  },

  clearTarget: () =>
    safeSetStoreState(
      set,
      {
        activeTarget: null,
        targetLoading: false,
        targetSaving: false,
        targetError: '',
        targetLoadStatus: 'idle',
      },
      {
        storeName: 'targetStore',
        actionName: 'clear_target',
      }
    ),
}));
