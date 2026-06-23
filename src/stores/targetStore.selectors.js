import { useMemo } from 'react';
import { buildEngineTargetState } from '../core/engine/indexPublic';
import { useTargetStore } from './targetStore';

export function buildSelectedEngineTargetState(profile = null, activeTarget = null) {
  return buildEngineTargetState(profile || {}, activeTarget || null);
}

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

export function selectTargetLoadStatus() {
  return useTargetStore.getState().targetLoadStatus || 'idle';
}

export function selectEngineTargetState(profile = null) {
  return buildSelectedEngineTargetState(profile, selectActiveTarget());
}

export function useActiveTarget() {
  return useTargetStore((state) => state.activeTarget || null);
}

export function useEngineTargetState(profile = null) {
  const activeTarget = useTargetStore((state) => state.activeTarget || null);

  return useMemo(
    () => buildSelectedEngineTargetState(profile, activeTarget),
    [profile, activeTarget]
  );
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

export function useTargetLoadStatus() {
  return useTargetStore((state) => state.targetLoadStatus || 'idle');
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
