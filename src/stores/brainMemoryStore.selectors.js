import { useBrainMemoryStore } from './brainMemoryStore';

export function usePersistedBrainMemory(userId = '') {
  return useBrainMemoryStore((state) => (
    userId && state.brainMemoryUserId === userId
      ? state.persistedBrainMemory
      : null
  ));
}

export function useBrainMemoryLoading() {
  return useBrainMemoryStore((state) => state.brainMemoryLoading);
}

export function useBrainMemoryError() {
  return useBrainMemoryStore((state) => state.brainMemoryError);
}

export function useLoadBrainMemoryAction() {
  return useBrainMemoryStore((state) => state.loadBrainMemory);
}

export function useSyncBrainMemoryAction() {
  return useBrainMemoryStore((state) => state.syncBrainMemory);
}

export function useClearBrainMemoryAction() {
  return useBrainMemoryStore((state) => state.clearBrainMemory);
}
