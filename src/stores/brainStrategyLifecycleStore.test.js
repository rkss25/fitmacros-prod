import { beforeEach, describe, expect, it } from 'vitest';
import { createBrainStrategy } from '../core/engine/indexPublic';
import { useBrainStrategyLifecycleStore } from './brainStrategyLifecycleStore';

function buildStrategy(id = 'strategy.one', dayKey = '2026-07-01') {
  return createBrainStrategy({
    status: 'active',
    strategyId: id,
    generatedForDayKey: dayKey,
    horizonDays: 7,
    primaryObjective: 'stabilize_current_targets',
    lifecycle: {
      event: 'started',
      startedOnDayKey: dayKey,
      lastEvaluatedDayKey: dayKey,
      reviewAnchorDayKey: dayKey,
      reviewDayKey: '2026-07-08',
    },
  });
}

describe('brainStrategyLifecycleStore', () => {
  beforeEach(() => {
    useBrainStrategyLifecycleStore.getState().clearBrainStrategyLifecycle();
  });

  it('keeps one transient strategy snapshot for the current user', () => {
    const result = useBrainStrategyLifecycleStore
      .getState()
      .syncBrainStrategyLifecycle('user-a', buildStrategy());

    expect(result.status).toBe('synced');
    expect(useBrainStrategyLifecycleStore.getState()).toMatchObject({
      brainStrategyUserId: 'user-a',
      previousBrainStrategy: {
        strategyId: 'strategy.one',
      },
    });
  });

  it('skips unchanged snapshots and replaces state on account switch', () => {
    const strategy = buildStrategy();
    const store = useBrainStrategyLifecycleStore.getState();

    store.syncBrainStrategyLifecycle('user-a', strategy);
    expect(
      useBrainStrategyLifecycleStore
        .getState()
        .syncBrainStrategyLifecycle('user-a', strategy)
    ).toMatchObject({ status: 'skipped', reason: 'strategy_lifecycle_unchanged' });

    useBrainStrategyLifecycleStore
      .getState()
      .syncBrainStrategyLifecycle('user-b', buildStrategy('strategy.two'));

    expect(useBrainStrategyLifecycleStore.getState()).toMatchObject({
      brainStrategyUserId: 'user-b',
      previousBrainStrategy: {
        strategyId: 'strategy.two',
      },
    });
  });

  it('clears transient lifecycle state without touching persisted Brain memory', () => {
    useBrainStrategyLifecycleStore
      .getState()
      .syncBrainStrategyLifecycle('user-a', buildStrategy());
    useBrainStrategyLifecycleStore.getState().clearBrainStrategyLifecycle();

    expect(useBrainStrategyLifecycleStore.getState()).toMatchObject({
      brainStrategyUserId: '',
      previousBrainStrategy: null,
      brainStrategyFingerprint: '',
    });
  });
});
