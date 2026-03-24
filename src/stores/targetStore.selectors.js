import { useTargetStore } from './targetStore';

export function selectActiveTarget() {
  return useTargetStore.getState().activeTarget || null;
}

export function selectTargetLoading() {
  return Boolean(useTargetStore.getState().targetLoading);
}

export function selectTargetSaving() {
  return Boolean(useTargetStore.getState().targetSaving);
}

export function selectTargetError() {
  return useTargetStore.getState().targetError || '';
}

export function useActiveTarget() {
  return useTargetStore((state) => state.activeTarget || null);
}

export function useTargetLoading() {
  return useTargetStore((state) => Boolean(state.targetLoading));
}

export function useTargetSaving() {
  return useTargetStore((state) => Boolean(state.targetSaving));
}

export function useTargetError() {
  return useTargetStore((state) => state.targetError || '');
}

export function useLoadActiveTargetAction() {
  return useTargetStore((state) => state.loadActiveTarget);
}

export function useSaveTargetAction() {
  return useTargetStore((state) => state.saveTarget);
}

export function useClearTargetErrorAction() {
  return useTargetStore((state) => state.clearTargetError);
}

export function useClearTargetAction() {
  return useTargetStore((state) => state.clearTarget);
}
