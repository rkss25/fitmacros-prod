import { describe, expect, it } from 'vitest';
import { createBrainStrategy } from './strategyContract.js';
import { resolveBrainStrategyLifecycle } from './strategyLifecycle.js';
import {
  BRAIN_STRATEGY_EVIDENCE_TRENDS,
  BRAIN_STRATEGY_LIFECYCLE_EVENTS,
} from './strategyLifecycleTypes.js';
import {
  BRAIN_STRATEGY_OBJECTIVES,
  BRAIN_STRATEGY_REVIEW_TRIGGERS,
  BRAIN_STRATEGY_STATUSES,
} from './strategyTypes.js';

function buildPlannedStrategy(overrides = {}) {
  return createBrainStrategy({
    status: BRAIN_STRATEGY_STATUSES.active,
    strategyId: 'strategy.stabilize.alpha',
    generatedForDayKey: '2026-07-01',
    horizonDays: 7,
    primaryObjective: BRAIN_STRATEGY_OBJECTIVES.stabilizeCurrentTargets,
    actions: [{ type: 'hold_current_targets', priority: 100 }],
    successCriteria: [
      {
        id: 'criterion.review_window',
        type: 'review_window_completed',
        targetValue: 7,
        unit: 'days',
        direction: 'at_least',
      },
      {
        id: 'criterion.target_changes',
        type: 'unreviewed_target_changes',
        targetValue: 0,
        unit: 'changes',
        direction: 'at_most',
      },
    ],
    review: {
      trigger: BRAIN_STRATEGY_REVIEW_TRIGGERS.afterCalendarDays,
      threshold: 7,
      unit: 'days',
      dayKey: '2026-07-08',
      fallbackDayKey: '2026-07-08',
    },
    confidence: 'high',
    confidenceScore: 86,
    evidenceIds: ['evidence.one'],
    source: {
      recommendationType: 'keep_current_target',
      targetFingerprint: 'target.alpha',
      programPhaseFingerprint: 'phase.cut',
      evidenceFingerprint: 'evidence.window.alpha',
      materialEvidenceFingerprint: 'material.alpha',
      targetSource: 'user_override',
      goal: 'cut',
      programPhaseId: 'cut-1',
      programPhaseType: 'cut',
    },
    ...overrides,
  });
}

function buildLoggingStrategy(overrides = {}) {
  return buildPlannedStrategy({
    strategyId: 'strategy.logging.alpha',
    primaryObjective: BRAIN_STRATEGY_OBJECTIVES.improveLoggingConsistency,
    successCriteria: [
      {
        id: 'criterion.complete_days',
        type: 'complete_logging_days',
        targetValue: 5,
        unit: 'days',
        direction: 'at_least',
      },
      {
        id: 'criterion.coverage',
        type: 'logging_coverage_percent',
        targetValue: 70,
        unit: 'percent',
        direction: 'at_least',
      },
    ],
    review: {
      trigger: BRAIN_STRATEGY_REVIEW_TRIGGERS.afterCompleteLoggingDays,
      threshold: 5,
      unit: 'logged_days',
      dayKey: '2026-07-08',
      fallbackDayKey: '2026-07-08',
    },
    confidence: 'low',
    confidenceScore: 34,
    source: {
      recommendationType: 'improve_logging_first',
      targetFingerprint: 'target.alpha',
      programPhaseFingerprint: 'phase.cut',
      evidenceFingerprint: 'evidence.window.alpha',
      materialEvidenceFingerprint: 'material.alpha',
      targetSource: 'user_override',
      goal: 'cut',
      programPhaseId: 'cut-1',
      programPhaseType: 'cut',
    },
    ...overrides,
  });
}

function loggedDays(dayKeys = []) {
  return dayKeys.map((dayId) => ({ dayId, entryCount: 3, totals: { kcal: 2000 } }));
}

describe('Brain strategy lifecycle', () => {
  it('starts a strategy and anchors the review window once', () => {
    const result = resolveBrainStrategyLifecycle({
      plannedStrategy: buildPlannedStrategy(),
      todayKey: '2026-07-01',
    });

    expect(result.lifecycle).toMatchObject({
      event: BRAIN_STRATEGY_LIFECYCLE_EVENTS.started,
      startedOnDayKey: '2026-07-01',
      reviewAnchorDayKey: '2026-07-01',
      reviewDayKey: '2026-07-08',
      ageDays: 0,
      continuationCount: 0,
    });
    expect(result.review.dayKey).toBe('2026-07-08');
  });

  it('continues the same strategy without moving its anchored review day', () => {
    const started = resolveBrainStrategyLifecycle({
      plannedStrategy: buildPlannedStrategy(),
      todayKey: '2026-07-01',
    });
    const continued = resolveBrainStrategyLifecycle({
      plannedStrategy: buildPlannedStrategy({
        generatedForDayKey: '2026-07-03',
        review: {
          trigger: BRAIN_STRATEGY_REVIEW_TRIGGERS.afterCalendarDays,
          threshold: 7,
          unit: 'days',
          dayKey: '2026-07-10',
          fallbackDayKey: '2026-07-10',
        },
      }),
      previousStrategy: started,
      todayKey: '2026-07-03',
    });

    expect(continued.lifecycle).toMatchObject({
      event: BRAIN_STRATEGY_LIFECYCLE_EVENTS.continued,
      startedOnDayKey: '2026-07-01',
      reviewDayKey: '2026-07-08',
      ageDays: 2,
      continuationCount: 1,
    });
    expect(continued.review.dayKey).toBe('2026-07-08');
  });

  it('keeps same-day reevaluation idempotent', () => {
    const started = resolveBrainStrategyLifecycle({
      plannedStrategy: buildPlannedStrategy(),
      todayKey: '2026-07-01',
    });
    const repeated = resolveBrainStrategyLifecycle({
      plannedStrategy: buildPlannedStrategy(),
      previousStrategy: started,
      todayKey: '2026-07-01',
    });

    expect(repeated.lifecycle).toEqual(started.lifecycle);
  });

  it('completes a logging strategy only after its anchored success criteria are met', () => {
    const started = resolveBrainStrategyLifecycle({
      plannedStrategy: buildLoggingStrategy(),
      todayKey: '2026-07-01',
    });
    const completed = resolveBrainStrategyLifecycle({
      plannedStrategy: buildLoggingStrategy({ generatedForDayKey: '2026-07-07' }),
      previousStrategy: started,
      dailyLogs: loggedDays([
        '2026-07-01',
        '2026-07-02',
        '2026-07-03',
        '2026-07-05',
        '2026-07-07',
      ]),
      todayKey: '2026-07-07',
    });

    expect(completed.status).toBe(BRAIN_STRATEGY_STATUSES.completed);
    expect(completed.lifecycle.event).toBe(BRAIN_STRATEGY_LIFECYCLE_EVENTS.completed);
    expect(completed.lifecycle.completion).toMatchObject({
      isComplete: true,
      completedOnDayKey: '2026-07-07',
      pendingCriterionIds: [],
    });
  });

  it('completes an explicit target review on the same day as the user decision', () => {
    const reviewStrategy = buildPlannedStrategy({
      strategyId: 'strategy.review.alpha',
      primaryObjective: BRAIN_STRATEGY_OBJECTIVES.reviewTargetAlignment,
      successCriteria: [{
        id: 'criterion.target_review',
        type: 'target_review_completed',
        targetValue: 1,
        unit: 'review',
        direction: 'at_least',
      }],
      review: {
        trigger: BRAIN_STRATEGY_REVIEW_TRIGGERS.afterTargetReview,
        threshold: 1,
        unit: 'review',
      },
    });
    const started = resolveBrainStrategyLifecycle({
      plannedStrategy: reviewStrategy,
      todayKey: '2026-07-01',
    });
    const completed = resolveBrainStrategyLifecycle({
      plannedStrategy: reviewStrategy,
      previousStrategy: started,
      todayKey: '2026-07-01',
      strategyProgress: { targetReviewCompleted: true },
    });

    expect(completed.status).toBe(BRAIN_STRATEGY_STATUSES.completed);
    expect(completed.lifecycle.event).toBe(BRAIN_STRATEGY_LIFECYCLE_EVENTS.completed);
    expect(completed.lifecycle.completion.satisfiedCriterionIds).toContain('criterion.target_review');
  });

  it('holds a different candidate during the minimum hysteresis window', () => {
    const started = resolveBrainStrategyLifecycle({
      plannedStrategy: buildPlannedStrategy(),
      todayKey: '2026-07-01',
    });
    const candidate = buildLoggingStrategy({
      strategyId: 'strategy.logging.beta',
      generatedForDayKey: '2026-07-02',
    });
    const held = resolveBrainStrategyLifecycle({
      plannedStrategy: candidate,
      previousStrategy: started,
      todayKey: '2026-07-02',
    });

    expect(held.strategyId).toBe(started.strategyId);
    expect(held.lifecycle.event).toBe(BRAIN_STRATEGY_LIFECYCLE_EVENTS.held);
    expect(held.lifecycle.candidateStrategyId).toBe(candidate.strategyId);
    expect(held.lifecycle.evidenceTrend).toBe(BRAIN_STRATEGY_EVIDENCE_TRENDS.weakened);
  });

  it('replaces a different candidate after the minimum hold window', () => {
    const started = resolveBrainStrategyLifecycle({
      plannedStrategy: buildPlannedStrategy(),
      todayKey: '2026-07-01',
    });
    const candidate = buildLoggingStrategy({
      strategyId: 'strategy.logging.beta',
      confidence: 'high',
      confidenceScore: 82,
      generatedForDayKey: '2026-07-05',
    });
    const replaced = resolveBrainStrategyLifecycle({
      plannedStrategy: candidate,
      previousStrategy: started,
      todayKey: '2026-07-05',
    });

    expect(replaced.strategyId).toBe(candidate.strategyId);
    expect(replaced.lifecycle).toMatchObject({
      event: BRAIN_STRATEGY_LIFECYCLE_EVENTS.replaced,
      startedOnDayKey: '2026-07-05',
      replacedStrategyId: started.strategyId,
    });
  });

  it('replaces immediately when the active target changes', () => {
    const started = resolveBrainStrategyLifecycle({
      plannedStrategy: buildPlannedStrategy(),
      todayKey: '2026-07-01',
    });
    const changedTarget = buildPlannedStrategy({
      strategyId: 'strategy.stabilize.changed-target',
      source: {
        ...buildPlannedStrategy().source,
        targetFingerprint: 'target.beta',
      },
    });
    const replaced = resolveBrainStrategyLifecycle({
      plannedStrategy: changedTarget,
      previousStrategy: started,
      todayKey: '2026-07-02',
    });

    expect(replaced.strategyId).toBe(changedTarget.strategyId);
    expect(replaced.lifecycle.event).toBe(BRAIN_STRATEGY_LIFECYCLE_EVENTS.replaced);
    expect(replaced.lifecycle.invalidationReasons).toContain('strategy_target_changed');
  });

  it('replaces immediately when the active program phase changes', () => {
    const started = resolveBrainStrategyLifecycle({
      plannedStrategy: buildPlannedStrategy(),
      todayKey: '2026-07-01',
    });
    const changedPhase = buildPlannedStrategy({
      strategyId: 'strategy.stabilize.changed-phase',
      source: {
        ...buildPlannedStrategy().source,
        programPhaseFingerprint: 'phase.maintenance',
        programPhaseId: 'maintenance-1',
        programPhaseType: 'maintenance',
      },
    });
    const replaced = resolveBrainStrategyLifecycle({
      plannedStrategy: changedPhase,
      previousStrategy: started,
      todayKey: '2026-07-02',
    });

    expect(replaced.lifecycle.invalidationReasons).toContain('strategy_program_phase_changed');
    expect(replaced.lifecycle.event).toBe(BRAIN_STRATEGY_LIFECYCLE_EVENTS.replaced);
  });

  it('records strengthening and weakening without changing target authority', () => {
    const started = resolveBrainStrategyLifecycle({
      plannedStrategy: buildPlannedStrategy({ confidenceScore: 60 }),
      todayKey: '2026-07-01',
    });
    const strengthened = resolveBrainStrategyLifecycle({
      plannedStrategy: buildPlannedStrategy({
        confidenceScore: 82,
        evidenceIds: ['evidence.one', 'evidence.two'],
      }),
      previousStrategy: started,
      todayKey: '2026-07-02',
    });
    const weakened = resolveBrainStrategyLifecycle({
      plannedStrategy: buildPlannedStrategy({ confidenceScore: 40 }),
      previousStrategy: strengthened,
      todayKey: '2026-07-03',
    });

    expect(strengthened.lifecycle.evidenceTrend).toBe(BRAIN_STRATEGY_EVIDENCE_TRENDS.strengthened);
    expect(weakened.lifecycle.evidenceTrend).toBe(BRAIN_STRATEGY_EVIDENCE_TRENDS.weakened);
    expect(weakened.guardrails.canAutoApplyTargetChange).toBe(false);
    expect(weakened.guardrails.canTriggerTargetChangeAlone).toBe(false);
  });

  it('prioritizes target-context invalidation over completion that becomes eligible on the same run', () => {
    const started = resolveBrainStrategyLifecycle({
      plannedStrategy: buildLoggingStrategy(),
      todayKey: '2026-07-01',
    });
    const changedTarget = buildLoggingStrategy({
      strategyId: 'strategy.logging.changed-target',
      generatedForDayKey: '2026-07-07',
      source: {
        ...buildLoggingStrategy().source,
        targetFingerprint: 'target.beta',
      },
    });
    const replaced = resolveBrainStrategyLifecycle({
      plannedStrategy: changedTarget,
      previousStrategy: started,
      dailyLogs: loggedDays([
        '2026-07-01',
        '2026-07-02',
        '2026-07-03',
        '2026-07-05',
        '2026-07-07',
      ]),
      todayKey: '2026-07-07',
    });

    expect(replaced.status).toBe(BRAIN_STRATEGY_STATUSES.active);
    expect(replaced.strategyId).toBe(changedTarget.strategyId);
    expect(replaced.lifecycle.event).toBe(BRAIN_STRATEGY_LIFECYCLE_EVENTS.replaced);
    expect(replaced.lifecycle.invalidationReasons).toContain('strategy_target_changed');
  });

  it('keeps a completed strategy terminal during same-day store-driven reevaluation', () => {
    const started = resolveBrainStrategyLifecycle({
      plannedStrategy: buildLoggingStrategy(),
      todayKey: '2026-07-01',
    });
    const completed = resolveBrainStrategyLifecycle({
      plannedStrategy: buildLoggingStrategy({ generatedForDayKey: '2026-07-07' }),
      previousStrategy: started,
      dailyLogs: loggedDays([
        '2026-07-01',
        '2026-07-02',
        '2026-07-03',
        '2026-07-05',
        '2026-07-07',
      ]),
      todayKey: '2026-07-07',
    });
    const repeated = resolveBrainStrategyLifecycle({
      plannedStrategy: buildLoggingStrategy({ generatedForDayKey: '2026-07-07' }),
      previousStrategy: completed,
      dailyLogs: loggedDays([
        '2026-07-01',
        '2026-07-02',
        '2026-07-03',
        '2026-07-05',
        '2026-07-07',
      ]),
      todayKey: '2026-07-07',
    });

    expect(repeated.status).toBe(BRAIN_STRATEGY_STATUSES.completed);
    expect(repeated.lifecycle).toEqual(completed.lifecycle);
  });

  it('keeps a completed strategy terminal across later days until re-eligibility', () => {
    const started = resolveBrainStrategyLifecycle({
      plannedStrategy: buildLoggingStrategy(),
      todayKey: '2026-07-01',
    });
    const completed = resolveBrainStrategyLifecycle({
      plannedStrategy: buildLoggingStrategy({ generatedForDayKey: '2026-07-07' }),
      previousStrategy: started,
      dailyLogs: loggedDays([
        '2026-07-01',
        '2026-07-02',
        '2026-07-03',
        '2026-07-05',
        '2026-07-07',
      ]),
      todayKey: '2026-07-07',
    });
    const nextDay = resolveBrainStrategyLifecycle({
      plannedStrategy: buildLoggingStrategy({ generatedForDayKey: '2026-07-08' }),
      previousStrategy: completed,
      todayKey: '2026-07-08',
    });

    expect(nextDay.status).toBe(BRAIN_STRATEGY_STATUSES.completed);
    expect(nextDay.lifecycle.event).toBe(BRAIN_STRATEGY_LIFECYCLE_EVENTS.completed);
    expect(nextDay.lifecycle.reeligibleOnDayKey).toBe('2026-07-14');
    expect(nextDay.lifecycle.reasons).toContain('strategy_terminal_cooldown_active');
  });

  it('allows a terminal strategy to restart when material evidence changes', () => {
    const started = resolveBrainStrategyLifecycle({
      plannedStrategy: buildLoggingStrategy({
        source: {
          ...buildLoggingStrategy().source,
          evidenceFingerprint: 'evidence.window.alpha',
          materialEvidenceFingerprint: 'material.alpha',
        },
      }),
      todayKey: '2026-07-01',
    });
    const completed = resolveBrainStrategyLifecycle({
      plannedStrategy: buildLoggingStrategy({
        generatedForDayKey: '2026-07-07',
        source: {
          ...buildLoggingStrategy().source,
          evidenceFingerprint: 'evidence.window.alpha',
          materialEvidenceFingerprint: 'material.alpha',
        },
      }),
      previousStrategy: started,
      dailyLogs: loggedDays([
        '2026-07-01',
        '2026-07-02',
        '2026-07-03',
        '2026-07-05',
        '2026-07-07',
      ]),
      todayKey: '2026-07-07',
    });
    const restarted = resolveBrainStrategyLifecycle({
      plannedStrategy: buildLoggingStrategy({
        generatedForDayKey: '2026-07-08',
        source: {
          ...buildLoggingStrategy().source,
          evidenceFingerprint: 'evidence.window.beta',
          materialEvidenceFingerprint: 'material.beta',
        },
      }),
      previousStrategy: completed,
      todayKey: '2026-07-08',
    });

    expect(restarted.status).toBe(BRAIN_STRATEGY_STATUSES.active);
    expect(restarted.lifecycle.event).toBe(BRAIN_STRATEGY_LIFECYCLE_EVENTS.replaced);
    expect(restarted.lifecycle.invalidationReasons).toContain('strategy_terminal_material_evidence_changed');
  });

  it('invalidates an unrecoverable strategy when its review arrives without current evidence', () => {
    const started = resolveBrainStrategyLifecycle({
      plannedStrategy: buildLoggingStrategy(),
      todayKey: '2026-07-01',
    });
    const invalidated = resolveBrainStrategyLifecycle({
      plannedStrategy: createBrainStrategy({ status: BRAIN_STRATEGY_STATUSES.inactive }),
      previousStrategy: started,
      todayKey: '2026-07-08',
    });

    expect(invalidated.status).toBe(BRAIN_STRATEGY_STATUSES.invalidated);
    expect(invalidated.lifecycle.event).toBe(BRAIN_STRATEGY_LIFECYCLE_EVENTS.invalidated);
    expect(invalidated.blockedReasons).toContain('strategy_evidence_unavailable_at_review');
  });

  it('keeps a terminal strategy held when only the rolling diagnostic fingerprint changes', () => {
    const started = resolveBrainStrategyLifecycle({
      plannedStrategy: buildLoggingStrategy(),
      todayKey: '2026-07-01',
    });
    const completed = resolveBrainStrategyLifecycle({
      plannedStrategy: buildLoggingStrategy({ generatedForDayKey: '2026-07-07' }),
      previousStrategy: started,
      dailyLogs: loggedDays([
        '2026-07-01',
        '2026-07-02',
        '2026-07-03',
        '2026-07-05',
        '2026-07-07',
      ]),
      todayKey: '2026-07-07',
    });
    const nextDay = resolveBrainStrategyLifecycle({
      plannedStrategy: buildLoggingStrategy({
        generatedForDayKey: '2026-07-08',
        source: {
          ...buildLoggingStrategy().source,
          evidenceFingerprint: 'evidence.window.rolled',
          materialEvidenceFingerprint: 'material.alpha',
        },
      }),
      previousStrategy: completed,
      todayKey: '2026-07-08',
    });

    expect(completed.lifecycle.terminalMaterialEvidenceFingerprint).toBe('material.alpha');
    expect(nextDay.status).toBe(BRAIN_STRATEGY_STATUSES.completed);
    expect(nextDay.lifecycle.reasons).toContain('strategy_terminal_cooldown_active');
    expect(nextDay.lifecycle.invalidationReasons).not.toContain(
      'strategy_terminal_material_evidence_changed'
    );
  });

  it('keeps an invalidated strategy terminal when only the rolling diagnostic fingerprint changes', () => {
    const started = resolveBrainStrategyLifecycle({
      plannedStrategy: buildLoggingStrategy(),
      todayKey: '2026-07-01',
    });
    const invalidated = resolveBrainStrategyLifecycle({
      plannedStrategy: createBrainStrategy({ status: BRAIN_STRATEGY_STATUSES.inactive }),
      previousStrategy: started,
      todayKey: '2026-07-08',
    });
    const nextDay = resolveBrainStrategyLifecycle({
      plannedStrategy: buildLoggingStrategy({
        generatedForDayKey: '2026-07-09',
        source: {
          ...buildLoggingStrategy().source,
          evidenceFingerprint: 'evidence.window.rolled',
          materialEvidenceFingerprint: 'material.alpha',
        },
      }),
      previousStrategy: invalidated,
      todayKey: '2026-07-09',
    });

    expect(nextDay.status).toBe(BRAIN_STRATEGY_STATUSES.invalidated);
    expect(nextDay.lifecycle.reasons).toContain('strategy_terminal_cooldown_active');
  });

  it('restarts a terminal strategy exactly when the cooldown day is reached', () => {
    const started = resolveBrainStrategyLifecycle({
      plannedStrategy: buildLoggingStrategy(),
      todayKey: '2026-07-01',
    });
    const completed = resolveBrainStrategyLifecycle({
      plannedStrategy: buildLoggingStrategy({ generatedForDayKey: '2026-07-07' }),
      previousStrategy: started,
      dailyLogs: loggedDays([
        '2026-07-01',
        '2026-07-02',
        '2026-07-03',
        '2026-07-05',
        '2026-07-07',
      ]),
      todayKey: '2026-07-07',
    });
    const beforeCooldown = resolveBrainStrategyLifecycle({
      plannedStrategy: buildLoggingStrategy({ generatedForDayKey: '2026-07-13' }),
      previousStrategy: completed,
      todayKey: '2026-07-13',
    });
    const onCooldown = resolveBrainStrategyLifecycle({
      plannedStrategy: buildLoggingStrategy({ generatedForDayKey: '2026-07-14' }),
      previousStrategy: beforeCooldown,
      todayKey: '2026-07-14',
    });

    expect(beforeCooldown.status).toBe(BRAIN_STRATEGY_STATUSES.completed);
    expect(onCooldown.status).toBe(BRAIN_STRATEGY_STATUSES.active);
    expect(onCooldown.lifecycle.event).toBe(BRAIN_STRATEGY_LIFECYCLE_EVENTS.replaced);
    expect(onCooldown.lifecycle.invalidationReasons).toContain(
      'strategy_terminal_cooldown_completed'
    );
  });

  it('allows terminal re-eligibility after a material program-phase change', () => {
    const started = resolveBrainStrategyLifecycle({
      plannedStrategy: buildLoggingStrategy(),
      todayKey: '2026-07-01',
    });
    const completed = resolveBrainStrategyLifecycle({
      plannedStrategy: buildLoggingStrategy({ generatedForDayKey: '2026-07-07' }),
      previousStrategy: started,
      dailyLogs: loggedDays([
        '2026-07-01',
        '2026-07-02',
        '2026-07-03',
        '2026-07-05',
        '2026-07-07',
      ]),
      todayKey: '2026-07-07',
    });
    const restarted = resolveBrainStrategyLifecycle({
      plannedStrategy: buildLoggingStrategy({
        generatedForDayKey: '2026-07-08',
        source: {
          ...buildLoggingStrategy().source,
          programPhaseFingerprint: 'phase.maintenance',
        },
      }),
      previousStrategy: completed,
      todayKey: '2026-07-08',
    });

    expect(restarted.status).toBe(BRAIN_STRATEGY_STATUSES.active);
    expect(restarted.lifecycle.event).toBe(BRAIN_STRATEGY_LIFECYCLE_EVENTS.replaced);
    expect(restarted.lifecycle.invalidationReasons).toContain('strategy_terminal_context_changed');
  });

});
