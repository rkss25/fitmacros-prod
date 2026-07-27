import { beforeEach, describe, expect, it } from 'vitest';

import {
  BRAIN_STRATEGY_REVIEW_TYPES,
  buildBrainStrategyProgress,
  useBrainStrategyProgressStore,
} from './brainStrategyProgressStore';

describe('brainStrategyProgressStore', () => {
  beforeEach(() => {
    useBrainStrategyProgressStore.getState().clearBrainStrategyProgress();
  });

  it('scopes target-review receipts to the account, strategy start, and target', () => {
    useBrainStrategyProgressStore.getState().recordBrainStrategyReview('user-1', {
      reviewType: BRAIN_STRATEGY_REVIEW_TYPES.targetReview,
      dayKey: '2026-07-24',
      targetId: 'target-1',
    });

    const state = useBrainStrategyProgressStore.getState();
    expect(buildBrainStrategyProgress(state, {
      strategyId: 'strategy-1',
      generatedForDayKey: '2026-07-23',
      source: { targetId: 'target-1' },
      lifecycle: { startedOnDayKey: '2026-07-23' },
    }).targetReviewCompleted).toBe(true);

    expect(buildBrainStrategyProgress(state, {
      strategyId: 'strategy-1',
      generatedForDayKey: '2026-07-23',
      source: { targetId: 'target-2' },
      lifecycle: { startedOnDayKey: '2026-07-23' },
    }).targetReviewCompleted).toBe(false);
  });

  it('isolates account switches and clears transient receipts', () => {
    const store = useBrainStrategyProgressStore.getState();
    store.recordBrainStrategyReview('user-1', {
      reviewType: BRAIN_STRATEGY_REVIEW_TYPES.targetReview,
    });
    store.recordBrainStrategyReview('user-2', {
      reviewType: BRAIN_STRATEGY_REVIEW_TYPES.targetSetupReview,
    });

    expect(useBrainStrategyProgressStore.getState().targetReview).toBeNull();
    expect(useBrainStrategyProgressStore.getState().targetSetupReview).not.toBeNull();

    useBrainStrategyProgressStore.getState().clearBrainStrategyProgress();
    expect(useBrainStrategyProgressStore.getState().brainStrategyProgressUserId).toBe('');
  });
});
