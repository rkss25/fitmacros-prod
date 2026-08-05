import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./analytics', () => ({
  trackEvent: vi.fn(),
}));

import { trackEvent } from './analytics';
import { analyticsEvents } from './eventCatalog';
import {
  clearBrainTelemetryForTests,
  trackBrainMemoryOutcome,
  trackBrainObservedTdee,
  trackBrainStrategyLifecycle,
  trackBrainSurfaceSuppression,
} from './brainTelemetry';

describe('Brain observability telemetry', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearBrainTelemetryForTests();
  });

  it('emits a bounded lifecycle payload without raw user evidence', () => {
    trackBrainStrategyLifecycle({
      strategyId: 'strategy.alpha',
      status: 'active',
      primaryObjective: 'improve_logging_consistency',
      confidence: 'moderate',
      confidenceScore: 72,
      lifecycle: {
        event: 'continued',
        evidenceTrend: 'stable',
        reasons: ['one', 'two', 'three', 'four', 'five', 'six'],
        invalidationReasons: ['seven'],
      },
      guardrails: { manualTargetProtected: true },
      dailyLogs: [{ totals: { kcal: 2000 } }],
      weightHistory: [{ weightKg: 80 }],
      notes: 'private note',
    });

    expect(trackEvent).toHaveBeenCalledTimes(1);
    expect(trackEvent).toHaveBeenCalledWith(
      analyticsEvents.brainStrategyLifecycleChanged,
      expect.objectContaining({
        strategyId: 'strategy.alpha',
        event: 'continued',
        primaryObjective: 'improve_logging_consistency',
        manualTargetProtected: true,
        reasonCodes: ['one', 'two', 'three', 'four', 'five'],
      })
    );
    const payload = trackEvent.mock.calls[0][1];
    expect(payload).not.toHaveProperty('dailyLogs');
    expect(payload).not.toHaveProperty('weightHistory');
    expect(payload).not.toHaveProperty('notes');
  });


  it('reports terminal cooldown as a held terminal state rather than replacement churn', () => {
    trackBrainStrategyLifecycle({
      strategyId: 'strategy.completed',
      status: 'completed',
      primaryObjective: 'improve_logging_consistency',
      confidence: 'low',
      confidenceScore: 40,
      lifecycle: {
        event: 'completed',
        evidenceTrend: 'stable',
        reasons: ['strategy_terminal_cooldown_active'],
        invalidationReasons: [],
      },
      guardrails: { manualTargetProtected: true },
    });

    expect(trackEvent).toHaveBeenCalledWith(
      analyticsEvents.brainStrategyLifecycleChanged,
      expect.objectContaining({
        status: 'completed',
        event: 'completed',
        reasonCodes: ['strategy_terminal_cooldown_active'],
      })
    );
    expect(trackEvent.mock.calls[0][1].reasonCodes).not.toContain(
      'strategy_terminal_material_evidence_changed'
    );
  });

  it('deduplicates unchanged lifecycle and observed-TDEE evaluations', () => {
    const strategy = {
      strategyId: 'strategy.alpha',
      status: 'active',
      primaryObjective: 'stabilize_current_targets',
      confidence: 'high',
      confidenceScore: 90,
      lifecycle: { event: 'continued', evidenceTrend: 'stable', reasons: [] },
      guardrails: { manualTargetProtected: false },
    };
    const metabolism = {
      status: 'available',
      confidence: 'moderate',
      confidenceScore: 70,
      recommendedUse: 'supporting_evidence',
      canInformRecommendations: true,
      reasons: ['observed_tdee_available'],
    };

    trackBrainStrategyLifecycle(strategy);
    trackBrainStrategyLifecycle(strategy);
    trackBrainObservedTdee(metabolism);
    trackBrainObservedTdee(metabolism);

    expect(trackEvent).toHaveBeenCalledTimes(2);
  });

  it('deduplicates per account scope without placing account ids in the payload', () => {
    const strategy = {
      strategyId: 'strategy.shared',
      status: 'active',
      primaryObjective: 'stabilize_current_targets',
      confidence: 'high',
      confidenceScore: 90,
      lifecycle: { event: 'started', evidenceTrend: 'stable', reasons: [] },
      guardrails: { manualTargetProtected: false },
    };

    trackBrainStrategyLifecycle(strategy, { scopeKey: 'user-a' });
    trackBrainStrategyLifecycle(strategy, { scopeKey: 'user-a' });
    trackBrainStrategyLifecycle(strategy, { scopeKey: 'user-b' });

    expect(trackEvent).toHaveBeenCalledTimes(2);
    expect(trackEvent.mock.calls[0][1]).not.toHaveProperty('scopeKey');
    expect(trackEvent.mock.calls[1][1]).not.toHaveProperty('scopeKey');
  });

  it('records bounded memory outcomes and only reports real suppression', () => {
    trackBrainMemoryOutcome('load', {
      status: 'loaded',
      reason: 'snapshot_compatible',
      hasSnapshot: true,
      patternCount: 4,
      snapshot: { patterns: [{ raw: true }] },
    });
    trackBrainSurfaceSuppression('today', {
      strategyFamily: 'logging',
      suppressedCount: 0,
      reasons: ['none'],
    });
    trackBrainSurfaceSuppression('insights', {
      strategyFamily: 'logging',
      suppressedCount: 2,
      reasons: ['strategy_analysis_trace_overlap', 'strategy_recommendation_duplicate'],
      suppressedCards: [{ description: 'raw copy' }],
    });

    expect(trackEvent).toHaveBeenCalledTimes(2);
    expect(trackEvent).toHaveBeenNthCalledWith(
      1,
      analyticsEvents.brainMemoryLoadOutcome,
      {
        outcome: 'loaded',
        reasonCode: 'snapshot_compatible',
        hasSnapshot: true,
        patternCount: 4,
      }
    );
    expect(trackEvent).toHaveBeenNthCalledWith(
      2,
      analyticsEvents.brainSurfaceGuidanceSuppressed,
      {
        surface: 'insights',
        strategyFamily: 'logging',
        suppressedCount: 2,
        reasonCodes: ['strategy_analysis_trace_overlap', 'strategy_recommendation_duplicate'],
      }
    );
  });
});
