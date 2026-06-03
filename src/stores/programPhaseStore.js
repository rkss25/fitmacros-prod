import { create } from 'zustand';

import {
  normalizeProgramPhase,
  sortProgramPhases,
} from '../domain/programPhases';
import { getUserFacingNetworkMessage } from '../lib/network/networkErrors';
import { reportError } from '../lib/observability/errorReporter';
import { safeSetStoreState } from '../lib/stores/storeSafety';

const DEFAULT_PROGRAM_PHASE_LIMIT = 24;

export const useProgramPhaseStore = create((set, get) => ({
  programPhases: [],
  programPhasesLoading: false,
  programPhaseSaving: false,
  programPhaseError: '',
  programPhasesLastFetchedAt: 0,

  clearProgramPhaseError: () =>
    safeSetStoreState(
      set,
      { programPhaseError: '' },
      {
        storeName: 'programPhaseStore',
        actionName: 'clear_program_phase_error',
      }
    ),

  loadProgramPhases: async (uid, options = {}) => {
    if (!uid) return [];

    const force = Boolean(options?.force);
    const quiet = Boolean(options?.quiet || options?.prefetch);
    const limit = Number(options?.limit || DEFAULT_PROGRAM_PHASE_LIMIT);
    const hasCachedPhases = get().programPhases.length > 0;

    if (!force && hasCachedPhases) {
      return get().programPhases;
    }

    if (!quiet) {
      safeSetStoreState(
        set,
        { programPhasesLoading: true, programPhaseError: '' },
      {
        storeName: 'programPhaseStore',
          actionName: 'load_program_phases_start',
        }
      );
    }

    try {
      const { listProgramPhases } = await import('../lib/firebase/programPhaseRepo');
      const phases = sortProgramPhases(await listProgramPhases(uid, { limit }));

      safeSetStoreState(
        set,
        {
          programPhases: phases,
          programPhasesLoading: quiet ? get().programPhasesLoading : false,
          programPhaseError: '',
          programPhasesLastFetchedAt: Date.now(),
        },
        {
          storeName: 'programPhaseStore',
          actionName: quiet
            ? 'load_program_phases_background_success'
            : 'load_program_phases_success',
        }
      );

      return phases;
    } catch (error) {
      reportError(error, {
        area: 'program_phases',
        action: quiet
          ? 'load_program_phases_background'
          : 'load_program_phases',
      });

      safeSetStoreState(
        set,
        {
          programPhasesLoading: quiet ? get().programPhasesLoading : false,
          programPhaseError: quiet
            ? get().programPhaseError
            : getUserFacingNetworkMessage(
                error,
                'Unable to load your program phases right now.'
              ),
        },
        {
          storeName: 'programPhaseStore',
          actionName: quiet
            ? 'load_program_phases_background_failure'
            : 'load_program_phases_failure',
        }
      );

      return [];
    }
  },

  saveProgramPhase: async (uid, phaseInput = {}) => {
    if (!uid) return null;

    safeSetStoreState(
      set,
      { programPhaseSaving: true, programPhaseError: '' },
      {
        storeName: 'programPhaseStore',
        actionName: 'save_program_phase_start',
      }
    );

    try {
      const { saveProgramPhase } = await import('../lib/firebase/programPhaseRepo');
      const savedPhase = normalizeProgramPhase(await saveProgramPhase(uid, phaseInput));

      safeSetStoreState(
        set,
        (state) => ({
          programPhases: savedPhase
            ? sortProgramPhases([
                savedPhase,
                ...state.programPhases.filter(
                  (phase) => phase.phaseId !== savedPhase.phaseId && phase.id !== savedPhase.id
                ),
              ])
            : state.programPhases,
          programPhaseSaving: false,
          programPhaseError: '',
          programPhasesLastFetchedAt: Date.now(),
        }),
        {
          storeName: 'programPhaseStore',
          actionName: 'save_program_phase_success',
        }
      );

      return savedPhase;
    } catch (error) {
      reportError(error, {
        area: 'program_phases',
        action: 'save_program_phase',
      });

      safeSetStoreState(
        set,
        {
          programPhaseSaving: false,
          programPhaseError: getUserFacingNetworkMessage(
            error,
            'Unable to save your program phase right now.'
          ),
        },
        {
          storeName: 'programPhaseStore',
          actionName: 'save_program_phase_failure',
        }
      );

      return null;
    }
  },

  clearProgramPhases: () =>
    safeSetStoreState(
      set,
      {
        programPhases: [],
        programPhasesLoading: false,
        programPhaseSaving: false,
        programPhaseError: '',
        programPhasesLastFetchedAt: 0,
      },
      {
        storeName: 'programPhaseStore',
        actionName: 'clear_program_phases',
      }
    ),
}));
