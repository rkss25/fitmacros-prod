import { create } from 'zustand';

import { getTodayKey } from '../lib/utils/date';
import { safeSetStoreState } from '../lib/stores/storeSafety';

export const BRAIN_STRATEGY_REVIEW_TYPES = Object.freeze({
  targetReview: 'target_review',
  targetSetupReview: 'target_setup_review',
});

function normalizeReceipt(input = {}) {
  const reviewType = Object.values(BRAIN_STRATEGY_REVIEW_TYPES).includes(input.reviewType)
    ? input.reviewType
    : '';

  if (!reviewType) return null;

  return {
    reviewType,
    dayKey: String(input.dayKey || getTodayKey()).trim() || getTodayKey(),
    targetId: String(input.targetId || '').trim(),
    decision: String(input.decision || 'reviewed').trim() || 'reviewed',
  };
}

function receiptApplies(receipt = null, strategy = null) {
  if (!receipt || !strategy?.strategyId) return false;

  const startedOnDayKey = String(
    strategy?.lifecycle?.startedOnDayKey
    || strategy?.generatedForDayKey
    || ''
  ).trim();
  const strategyTargetId = String(strategy?.source?.targetId || '').trim();

  return Boolean(
    (!startedOnDayKey || receipt.dayKey >= startedOnDayKey)
    && (!strategyTargetId || !receipt.targetId || receipt.targetId === strategyTargetId)
  );
}

export function buildBrainStrategyProgress(receipts = {}, strategy = null) {
  const targetReview = receipts?.targetReview || null;
  const targetSetupReview = receipts?.targetSetupReview || null;

  return {
    targetReviewCompleted: receiptApplies(targetReview, strategy),
    targetSetupReviewCompleted: receiptApplies(targetSetupReview, strategy),
    receiptDayKeys: {
      targetReview: targetReview?.dayKey || '',
      targetSetupReview: targetSetupReview?.dayKey || '',
    },
  };
}

export const useBrainStrategyProgressStore = create((set, get) => ({
  brainStrategyProgressUserId: '',
  targetReview: null,
  targetSetupReview: null,

  recordBrainStrategyReview: (uid, input = {}) => {
    const requestUid = String(uid || '').trim();
    const receipt = normalizeReceipt(input);
    if (!requestUid || !receipt) {
      return { status: 'skipped', reason: 'strategy_review_receipt_invalid' };
    }

    const isUserSwitch = Boolean(
      get().brainStrategyProgressUserId
      && get().brainStrategyProgressUserId !== requestUid
    );
    const field = receipt.reviewType === BRAIN_STRATEGY_REVIEW_TYPES.targetSetupReview
      ? 'targetSetupReview'
      : 'targetReview';

    safeSetStoreState(
      set,
      {
        brainStrategyProgressUserId: requestUid,
        targetReview: isUserSwitch && field !== 'targetReview'
          ? null
          : field === 'targetReview'
            ? receipt
            : get().targetReview,
        targetSetupReview: isUserSwitch && field !== 'targetSetupReview'
          ? null
          : field === 'targetSetupReview'
            ? receipt
            : get().targetSetupReview,
      },
      {
        storeName: 'brainStrategyProgressStore',
        actionName: 'record_brain_strategy_review',
      }
    );

    return { status: 'recorded', receipt };
  },

  clearBrainStrategyProgress: () =>
    safeSetStoreState(
      set,
      {
        brainStrategyProgressUserId: '',
        targetReview: null,
        targetSetupReview: null,
      },
      {
        storeName: 'brainStrategyProgressStore',
        actionName: 'clear_brain_strategy_progress',
      }
    ),
}));

export const brainStrategyProgressStoreInternals = Object.freeze({
  normalizeReceipt,
  receiptApplies,
});
