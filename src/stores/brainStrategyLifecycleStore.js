import { create } from 'zustand';

import { createBrainStrategy } from '../core/engine/indexPublic';
import { safeSetStoreState } from '../lib/stores/storeSafety';
import { trackBrainStrategyLifecycle } from '../lib/observability/brainTelemetry';

function getStrategySnapshotFingerprint(strategy = null) {
  if (!strategy?.strategyId) return '';

  return JSON.stringify({
    strategyId: strategy.strategyId,
    status: strategy.status,
    generatedForDayKey: strategy.generatedForDayKey,
    confidenceScore: strategy.confidenceScore,
    evidenceIds: strategy.evidenceIds || [],
    signalIds: strategy.signalIds || [],
    decisionIds: strategy.decisionIds || [],
    review: strategy.review || {},
    source: strategy.source || {},
    lifecycle: strategy.lifecycle || {},
  });
}

export const useBrainStrategyLifecycleStore = create((set, get) => ({
  brainStrategyUserId: '',
  previousBrainStrategy: null,
  brainStrategyFingerprint: '',

  syncBrainStrategyLifecycle: (uid, strategy) => {
    const requestUid = String(uid || '').trim();
    if (!requestUid) {
      return { status: 'skipped', reason: 'strategy_user_missing' };
    }

    const normalized = createBrainStrategy(strategy || {});
    const fingerprint = getStrategySnapshotFingerprint(normalized);
    const current = get();

    if (
      current.brainStrategyUserId === requestUid
      && current.brainStrategyFingerprint === fingerprint
    ) {
      return { status: 'skipped', reason: 'strategy_lifecycle_unchanged' };
    }

    safeSetStoreState(
      set,
      {
        brainStrategyUserId: requestUid,
        previousBrainStrategy: normalized.strategyId ? normalized : null,
        brainStrategyFingerprint: fingerprint,
      },
      {
        storeName: 'brainStrategyLifecycleStore',
        actionName: current.brainStrategyUserId && current.brainStrategyUserId !== requestUid
          ? 'switch_brain_strategy_user'
          : 'sync_brain_strategy_lifecycle',
      }
    );

    if (normalized.strategyId) {
      trackBrainStrategyLifecycle(normalized, { scopeKey: requestUid });
    }

    return {
      status: normalized.strategyId ? 'synced' : 'cleared',
      strategy: normalized.strategyId ? normalized : null,
    };
  },

  clearBrainStrategyLifecycle: () =>
    safeSetStoreState(
      set,
      {
        brainStrategyUserId: '',
        previousBrainStrategy: null,
        brainStrategyFingerprint: '',
      },
      {
        storeName: 'brainStrategyLifecycleStore',
        actionName: 'clear_brain_strategy_lifecycle',
      }
    ),
}));

export const brainStrategyLifecycleStoreInternals = Object.freeze({
  getStrategySnapshotFingerprint,
});
