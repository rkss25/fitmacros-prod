import { useMemo } from 'react';

import {
  buildBrainStrategyProgress,
  useBrainStrategyProgressStore,
} from './brainStrategyProgressStore';

export function useBrainStrategyProgress(userId = '', strategy = null) {
  const storeUserId = useBrainStrategyProgressStore((state) => state.brainStrategyProgressUserId);
  const targetReview = useBrainStrategyProgressStore((state) => state.targetReview);
  const targetSetupReview = useBrainStrategyProgressStore((state) => state.targetSetupReview);

  return useMemo(() => {
    if (!userId || storeUserId !== userId) {
      return buildBrainStrategyProgress({}, strategy);
    }

    return buildBrainStrategyProgress({ targetReview, targetSetupReview }, strategy);
  }, [storeUserId, strategy, targetReview, targetSetupReview, userId]);
}

export function useRecordBrainStrategyReviewAction() {
  return useBrainStrategyProgressStore((state) => state.recordBrainStrategyReview);
}

export function useClearBrainStrategyProgressAction() {
  return useBrainStrategyProgressStore((state) => state.clearBrainStrategyProgress);
}
