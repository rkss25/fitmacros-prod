import { useProgramPhaseStore } from './programPhaseStore';

export function useProgramPhases() {
  return useProgramPhaseStore((state) => state.programPhases);
}

export function useProgramPhasesLoading() {
  return useProgramPhaseStore((state) => state.programPhasesLoading);
}

export function useProgramPhaseSaving() {
  return useProgramPhaseStore((state) => state.programPhaseSaving);
}

export function useProgramPhaseError() {
  return useProgramPhaseStore((state) => state.programPhaseError);
}

export function useLoadProgramPhasesAction() {
  return useProgramPhaseStore((state) => state.loadProgramPhases);
}

export function useSaveProgramPhaseAction() {
  return useProgramPhaseStore((state) => state.saveProgramPhase);
}

export function useClearProgramPhaseErrorAction() {
  return useProgramPhaseStore((state) => state.clearProgramPhaseError);
}
