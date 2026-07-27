import { useBrainStrategyLifecycleStore } from './brainStrategyLifecycleStore';

export function usePreviousBrainStrategy(userId = '') {
  return useBrainStrategyLifecycleStore((state) => (
    userId && state.brainStrategyUserId === userId
      ? state.previousBrainStrategy
      : null
  ));
}

export function useSyncBrainStrategyLifecycleAction() {
  return useBrainStrategyLifecycleStore((state) => state.syncBrainStrategyLifecycle);
}

export function useClearBrainStrategyLifecycleAction() {
  return useBrainStrategyLifecycleStore((state) => state.clearBrainStrategyLifecycle);
}
