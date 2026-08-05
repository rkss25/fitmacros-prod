import { addDaysToDayKey, isIsoDayKey } from '../../../lib/utils/date.js';
import { buildEngineRangeDaySummary } from '../dailyContext/dailyContext.js';
import { createBrainStrategy } from './strategyContract.js';
import { createBrainStrategyLifecycle } from './strategyLifecycleContract.js';
import {
  BRAIN_STRATEGY_EVIDENCE_TRENDS,
  BRAIN_STRATEGY_LIFECYCLE_EVENTS,
  BRAIN_STRATEGY_MINIMUM_HOLD_DAYS,
  BRAIN_STRATEGY_TERMINAL_COOLDOWN_DAYS,
} from './strategyLifecycleTypes.js';
import {
  BRAIN_STRATEGY_OBJECTIVES,
  BRAIN_STRATEGY_REVIEW_TRIGGERS,
  BRAIN_STRATEGY_STATUSES,
} from './strategyTypes.js';

function uniqueStrings(values = []) {
  return Array.from(new Set((Array.isArray(values) ? values : []).filter(Boolean).map(String)));
}

function toUtcDayNumber(dayKey = '') {
  if (!isIsoDayKey(dayKey)) return null;
  const [year, month, day] = String(dayKey).split('-').map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / 86400000);
}

function differenceInDays(startDayKey = '', endDayKey = '') {
  const start = toUtcDayNumber(startDayKey);
  const end = toUtcDayNumber(endDayKey);
  if (start === null || end === null) return 0;
  return Math.max(end - start, 0);
}

function getReviewDayKey(strategy = null, startedOnDayKey = '') {
  const existing = String(strategy?.review?.dayKey || strategy?.review?.fallbackDayKey || '').trim();
  if (existing) return existing;
  return addDaysToDayKey(startedOnDayKey, Number(strategy?.horizonDays || 0));
}

function getLoggedDayKeys(dailyLogs = [], startedOnDayKey = '', todayKey = '') {
  return uniqueStrings(
    (Array.isArray(dailyLogs) ? dailyLogs : [])
      .map((day) => buildEngineRangeDaySummary(day?.dayId || day?.date || '', day))
      .filter((day) => (
        day?.isLogged
        && (!startedOnDayKey || day.dayId >= startedOnDayKey)
        && (!todayKey || day.dayId <= todayKey)
      ))
      .map((day) => day.dayId)
  ).sort();
}

function getStrategyWindowMetrics({ dailyLogs = [], startedOnDayKey = '', todayKey = '' } = {}) {
  const loggedDayKeys = getLoggedDayKeys(dailyLogs, startedOnDayKey, todayKey);
  const ageDays = differenceInDays(startedOnDayKey, todayKey);
  const totalDays = startedOnDayKey && todayKey ? ageDays + 1 : 0;
  const loggingCoveragePercent = totalDays
    ? Math.round((loggedDayKeys.length / totalDays) * 100)
    : 0;

  return {
    ageDays,
    totalDays,
    completeLoggingDays: loggedDayKeys.length,
    loggingCoveragePercent,
  };
}

function resolveCriterionValue(criterion = {}, metrics = {}, strategyProgress = {}, invalidationReasons = []) {
  switch (criterion.type) {
    case 'complete_logging_days':
      return metrics.completeLoggingDays;
    case 'logging_coverage_percent':
      return metrics.loggingCoveragePercent;
    case 'review_window_completed':
      return metrics.ageDays;
    case 'unreviewed_target_changes':
      return invalidationReasons.some((reason) => reason === 'strategy_target_changed') ? 1 : 0;
    case 'target_review_completed':
      return strategyProgress?.targetReviewCompleted ? 1 : 0;
    case 'target_setup_review_completed':
      return strategyProgress?.targetSetupReviewCompleted ? 1 : 0;
    default:
      return null;
  }
}

function criterionSatisfied(criterion = {}, value = null) {
  if (!Number.isFinite(Number(value)) || !Number.isFinite(Number(criterion?.targetValue))) {
    return false;
  }

  return criterion?.direction === 'at_most'
    ? Number(value) <= Number(criterion.targetValue)
    : Number(value) >= Number(criterion.targetValue);
}

function evaluateCompletion({
  strategy = null,
  dailyLogs = [],
  todayKey = '',
  strategyProgress = {},
  invalidationReasons = [],
} = {}) {
  const startedOnDayKey = String(
    strategy?.lifecycle?.startedOnDayKey
    || strategy?.generatedForDayKey
    || todayKey
    || ''
  ).trim();
  const metrics = getStrategyWindowMetrics({ dailyLogs, startedOnDayKey, todayKey });
  const requiredCriteria = (Array.isArray(strategy?.successCriteria) ? strategy.successCriteria : [])
    .filter((criterion) => criterion?.trackingMode !== 'advisory');
  const satisfiedCriterionIds = [];
  const pendingCriterionIds = [];

  requiredCriteria.forEach((criterion) => {
    const value = resolveCriterionValue(
      criterion,
      metrics,
      strategyProgress,
      invalidationReasons
    );
    if (criterionSatisfied(criterion, value)) {
      satisfiedCriterionIds.push(criterion.id);
    } else {
      pendingCriterionIds.push(criterion.id);
    }
  });

  const reviewDayKey = getReviewDayKey(strategy, startedOnDayKey);
  const reviewDue = Boolean(reviewDayKey && todayKey && todayKey >= reviewDayKey);
  const trigger = strategy?.review?.trigger;
  let triggerSatisfied = false;

  if (trigger === BRAIN_STRATEGY_REVIEW_TRIGGERS.afterCalendarDays) {
    triggerSatisfied = reviewDue;
  } else if (trigger === BRAIN_STRATEGY_REVIEW_TRIGGERS.afterCompleteLoggingDays) {
    triggerSatisfied = metrics.completeLoggingDays >= Number(strategy?.review?.threshold || 0);
  } else if (trigger === BRAIN_STRATEGY_REVIEW_TRIGGERS.afterTargetReview) {
    triggerSatisfied = Boolean(
      strategyProgress?.targetReviewCompleted
      || strategyProgress?.targetSetupReviewCompleted
    );
  }

  const explicitUserReviewCompleted = Boolean(
    trigger === BRAIN_STRATEGY_REVIEW_TRIGGERS.afterTargetReview
    && triggerSatisfied
  );
  const isComplete = Boolean(
    (metrics.ageDays > 0 || explicitUserReviewCompleted)
    && triggerSatisfied
    && pendingCriterionIds.length === 0
  );

  return {
    isComplete,
    completedOnDayKey: isComplete ? todayKey : '',
    satisfiedCriterionIds,
    pendingCriterionIds,
    reasons: uniqueStrings([
      isComplete ? 'strategy_completion_criteria_satisfied' : '',
      reviewDue ? 'strategy_review_window_reached' : '',
      triggerSatisfied ? 'strategy_review_trigger_satisfied' : '',
    ]),
    reviewDue,
    metrics,
  };
}

function getInvalidationReasons(previousStrategy = null, plannedStrategy = null) {
  const reasons = [];
  const previousTargetFingerprint = String(previousStrategy?.source?.targetFingerprint || '');
  const currentTargetFingerprint = String(plannedStrategy?.source?.targetFingerprint || '');
  const previousPhaseFingerprint = String(previousStrategy?.source?.programPhaseFingerprint || '');
  const currentPhaseFingerprint = String(plannedStrategy?.source?.programPhaseFingerprint || '');

  if (
    previousTargetFingerprint
    && currentTargetFingerprint
    && previousTargetFingerprint !== currentTargetFingerprint
  ) {
    reasons.push('strategy_target_changed');
  }

  if (previousPhaseFingerprint !== currentPhaseFingerprint) {
    const eitherPhaseExists = Boolean(previousPhaseFingerprint || currentPhaseFingerprint);
    if (eitherPhaseExists) reasons.push('strategy_program_phase_changed');
  }

  return reasons;
}

function resolveEvidenceTrend(previousStrategy = null, currentStrategy = null) {
  const previousScore = Number(previousStrategy?.confidenceScore || 0);
  const currentScore = Number(currentStrategy?.confidenceScore || 0);
  const previousEvidenceCount = uniqueStrings(previousStrategy?.evidenceIds).length;
  const currentEvidenceCount = uniqueStrings(currentStrategy?.evidenceIds).length;

  if (!currentStrategy?.strategyId || previousStrategy?.strategyId !== currentStrategy.strategyId) {
    return BRAIN_STRATEGY_EVIDENCE_TRENDS.weakened;
  }
  if (currentScore >= previousScore + 10 || (
    currentEvidenceCount > previousEvidenceCount
    && currentScore >= previousScore
  )) {
    return BRAIN_STRATEGY_EVIDENCE_TRENDS.strengthened;
  }
  if (currentScore <= previousScore - 15) {
    return BRAIN_STRATEGY_EVIDENCE_TRENDS.weakened;
  }
  return BRAIN_STRATEGY_EVIDENCE_TRENDS.stable;
}

function buildLifecycle({
  event,
  strategy,
  todayKey,
  startedOnDayKey,
  previousStrategy = null,
  candidateStrategy = null,
  evidenceTrend = BRAIN_STRATEGY_EVIDENCE_TRENDS.none,
  continuationCount = 0,
  weakEvidenceDays = 0,
  terminalOnDayKey = '',
  reeligibleOnDayKey = '',
  terminalEvidenceFingerprint = '',
  terminalMaterialEvidenceFingerprint = '',
  completion = null,
  invalidationReasons = [],
  replacementAllowed = false,
  hysteresisReasons = [],
  reasons = [],
} = {}) {
  const reviewDayKey = getReviewDayKey(strategy, startedOnDayKey);
  const ageDays = differenceInDays(startedOnDayKey, todayKey);
  const daysRemaining = reviewDayKey && todayKey
    ? Math.max(differenceInDays(todayKey, reviewDayKey), 0)
    : 0;

  return createBrainStrategyLifecycle({
    event,
    startedOnDayKey,
    lastEvaluatedDayKey: todayKey,
    reviewAnchorDayKey: startedOnDayKey,
    reviewDayKey,
    ageDays,
    daysRemaining,
    continuationCount,
    weakEvidenceDays,
    terminalOnDayKey,
    reeligibleOnDayKey,
    terminalEvidenceFingerprint,
    terminalMaterialEvidenceFingerprint,
    previousStrategyId: previousStrategy?.strategyId || '',
    candidateStrategyId: candidateStrategy?.strategyId || '',
    replacedStrategyId: event === BRAIN_STRATEGY_LIFECYCLE_EVENTS.replaced
      ? previousStrategy?.strategyId || ''
      : '',
    invalidatedStrategyId: invalidationReasons.length
      ? previousStrategy?.strategyId || ''
      : '',
    evidenceTrend,
    previousConfidenceScore: Number(previousStrategy?.confidenceScore || 0),
    currentConfidenceScore: Number(candidateStrategy?.confidenceScore ?? strategy?.confidenceScore ?? 0),
    completion,
    hysteresis: {
      minimumHoldDays: BRAIN_STRATEGY_MINIMUM_HOLD_DAYS,
      protectedUntilDayKey: addDaysToDayKey(startedOnDayKey, BRAIN_STRATEGY_MINIMUM_HOLD_DAYS),
      replacementAllowed,
      reasons: hysteresisReasons,
    },
    invalidationReasons,
    reasons,
  });
}

function anchorStrategyReview(strategy = null, startedOnDayKey = '') {
  const reviewDayKey = addDaysToDayKey(startedOnDayKey, Number(strategy?.horizonDays || 0));
  return {
    ...(strategy?.review || {}),
    dayKey: reviewDayKey,
    fallbackDayKey: reviewDayKey,
  };
}

function startStrategy({
  plannedStrategy,
  previousStrategy = null,
  todayKey,
  event = BRAIN_STRATEGY_LIFECYCLE_EVENTS.started,
  invalidationReasons = [],
} = {}) {
  const startedOnDayKey = todayKey;
  return createBrainStrategy({
    ...plannedStrategy,
    generatedForDayKey: todayKey,
    review: anchorStrategyReview(plannedStrategy, startedOnDayKey),
    reasons: uniqueStrings([
      ...(plannedStrategy?.reasons || []),
      event === BRAIN_STRATEGY_LIFECYCLE_EVENTS.replaced
        ? 'strategy_lifecycle_replaced_previous_strategy'
        : 'strategy_lifecycle_started',
      ...invalidationReasons,
    ]),
    lifecycle: buildLifecycle({
      event,
      strategy: plannedStrategy,
      todayKey,
      startedOnDayKey,
      previousStrategy,
      candidateStrategy: plannedStrategy,
      evidenceTrend: BRAIN_STRATEGY_EVIDENCE_TRENDS.stable,
      invalidationReasons,
      replacementAllowed: true,
      hysteresisReasons: invalidationReasons.length
        ? ['strategy_hysteresis_bypassed_by_context_change']
        : ['strategy_no_previous_active_strategy'],
      reasons: [
        event === BRAIN_STRATEGY_LIFECYCLE_EVENTS.replaced
          ? 'strategy_replacement_started'
          : 'strategy_start_anchored',
      ],
    }),
  });
}

function continueStrategy({
  previousStrategy,
  plannedStrategy = null,
  dailyLogs = [],
  todayKey,
  strategyProgress = {},
  event = BRAIN_STRATEGY_LIFECYCLE_EVENTS.continued,
  reason = 'strategy_lifecycle_continued',
} = {}) {
  const startedOnDayKey = String(
    previousStrategy?.lifecycle?.startedOnDayKey
    || previousStrategy?.generatedForDayKey
    || todayKey
  );
  const sameDayEvaluation = previousStrategy?.lifecycle?.lastEvaluatedDayKey === todayKey;
  const evidenceTrend = plannedStrategy
    ? resolveEvidenceTrend(previousStrategy, plannedStrategy)
    : BRAIN_STRATEGY_EVIDENCE_TRENDS.weakened;
  const weakEvidenceDays = sameDayEvaluation
    ? Number(previousStrategy?.lifecycle?.weakEvidenceDays || 0)
    : evidenceTrend === BRAIN_STRATEGY_EVIDENCE_TRENDS.weakened
      ? Number(previousStrategy?.lifecycle?.weakEvidenceDays || 0) + 1
      : 0;
  const completion = evaluateCompletion({
    strategy: previousStrategy,
    dailyLogs,
    todayKey,
    strategyProgress,
  });
  const sourceStrategy = plannedStrategy?.strategyId === previousStrategy?.strategyId
    ? plannedStrategy
    : previousStrategy;

  if (completion.isComplete) {
    return createBrainStrategy({
      ...sourceStrategy,
      status: BRAIN_STRATEGY_STATUSES.completed,
      generatedForDayKey: todayKey,
      review: anchorStrategyReview(previousStrategy, startedOnDayKey),
      reasons: uniqueStrings([
        ...(sourceStrategy?.reasons || []),
        'strategy_lifecycle_completed',
      ]),
      lifecycle: buildLifecycle({
        event: BRAIN_STRATEGY_LIFECYCLE_EVENTS.completed,
        strategy: previousStrategy,
        todayKey,
        startedOnDayKey,
        previousStrategy,
        candidateStrategy: plannedStrategy,
        evidenceTrend,
        continuationCount: Number(previousStrategy?.lifecycle?.continuationCount || 0),
        weakEvidenceDays,
        terminalOnDayKey: todayKey,
        reeligibleOnDayKey: addDaysToDayKey(todayKey, BRAIN_STRATEGY_TERMINAL_COOLDOWN_DAYS),
        terminalEvidenceFingerprint: String(previousStrategy?.source?.evidenceFingerprint || ''),
        terminalMaterialEvidenceFingerprint: String(
          previousStrategy?.source?.materialEvidenceFingerprint || ''
        ),
        completion,
        replacementAllowed: true,
        hysteresisReasons: ['strategy_completion_bypasses_hysteresis'],
        reasons: ['strategy_completion_recorded'],
      }),
    });
  }

  return createBrainStrategy({
    ...sourceStrategy,
    status: BRAIN_STRATEGY_STATUSES.active,
    generatedForDayKey: todayKey,
    review: anchorStrategyReview(previousStrategy, startedOnDayKey),
    reasons: uniqueStrings([
      ...(sourceStrategy?.reasons || []),
      reason,
      evidenceTrend === BRAIN_STRATEGY_EVIDENCE_TRENDS.strengthened
        ? 'strategy_evidence_strengthened'
        : '',
      evidenceTrend === BRAIN_STRATEGY_EVIDENCE_TRENDS.weakened
        ? 'strategy_evidence_weakened'
        : '',
    ]),
    lifecycle: buildLifecycle({
      event,
      strategy: previousStrategy,
      todayKey,
      startedOnDayKey,
      previousStrategy,
      candidateStrategy: plannedStrategy,
      evidenceTrend,
      continuationCount: sameDayEvaluation
        ? Number(previousStrategy?.lifecycle?.continuationCount || 0)
        : Number(previousStrategy?.lifecycle?.continuationCount || 0) + 1,
      weakEvidenceDays,
      completion,
      replacementAllowed: false,
      hysteresisReasons: event === BRAIN_STRATEGY_LIFECYCLE_EVENTS.held
        ? ['strategy_candidate_held_by_hysteresis']
        : ['strategy_same_objective_continues'],
      reasons: [reason],
    }),
  });
}

function shouldHoldPrevious({ previousStrategy, plannedStrategy, todayKey } = {}) {
  const startedOnDayKey = String(
    previousStrategy?.lifecycle?.startedOnDayKey
    || previousStrategy?.generatedForDayKey
    || todayKey
  );
  const ageDays = differenceInDays(startedOnDayKey, todayKey);
  const reviewDayKey = getReviewDayKey(previousStrategy, startedOnDayKey);
  const reviewDue = Boolean(reviewDayKey && todayKey >= reviewDayKey);
  const urgentReplacement = plannedStrategy?.primaryObjective === BRAIN_STRATEGY_OBJECTIVES.repairTargetSetup;
  const previousScore = Number(previousStrategy?.confidenceScore || 0);
  const candidateScore = Number(plannedStrategy?.confidenceScore || 0);
  const weakEvidenceDays = Number(previousStrategy?.lifecycle?.weakEvidenceDays || 0);

  if (urgentReplacement || reviewDue) return false;
  if (ageDays < BRAIN_STRATEGY_MINIMUM_HOLD_DAYS) return true;
  if (weakEvidenceDays >= 2) return false;
  return candidateScore < previousScore - 15;
}

export function resolveBrainStrategyLifecycle({
  plannedStrategy = null,
  previousStrategy = null,
  dailyLogs = [],
  todayKey = '',
  strategyProgress = {},
} = {}) {
  const current = createBrainStrategy(plannedStrategy || {});
  const previous = previousStrategy?.strategyId
    ? createBrainStrategy(previousStrategy)
    : null;
  const currentIsActive = current.status === BRAIN_STRATEGY_STATUSES.active && current.strategyId;
  const previousIsActive = previous?.status === BRAIN_STRATEGY_STATUSES.active && previous?.strategyId;
  const previousIsTerminal = Boolean(
    previous?.strategyId
    && (
      previous.status === BRAIN_STRATEGY_STATUSES.completed
      || previous.status === BRAIN_STRATEGY_STATUSES.invalidated
    )
  );

  if (previousIsTerminal) {
    const contextChanged = Boolean(
      currentIsActive
      && (
        current.strategyId !== previous.strategyId
        || current.source?.targetFingerprint !== previous.source?.targetFingerprint
        || current.source?.programPhaseFingerprint !== previous.source?.programPhaseFingerprint
      )
    );
    const currentMaterialEvidenceFingerprint = String(
      current.source?.materialEvidenceFingerprint || ''
    );
    const terminalMaterialEvidenceFingerprint = String(
      previous.lifecycle?.terminalMaterialEvidenceFingerprint
      || previous.source?.materialEvidenceFingerprint
      || ''
    );
    const materialEvidenceChanged = Boolean(
      currentIsActive
      && currentMaterialEvidenceFingerprint
      && terminalMaterialEvidenceFingerprint
      && currentMaterialEvidenceFingerprint !== terminalMaterialEvidenceFingerprint
    );
    const reeligibleOnDayKey = String(
      previous.lifecycle?.reeligibleOnDayKey
      || addDaysToDayKey(
        previous.lifecycle?.terminalOnDayKey || previous.lifecycle?.lastEvaluatedDayKey || todayKey,
        BRAIN_STRATEGY_TERMINAL_COOLDOWN_DAYS
      )
    );

    if (
      currentIsActive
      && (contextChanged || materialEvidenceChanged || todayKey >= reeligibleOnDayKey)
    ) {
      return startStrategy({
        plannedStrategy: current,
        previousStrategy: previous,
        todayKey,
        event: BRAIN_STRATEGY_LIFECYCLE_EVENTS.replaced,
        invalidationReasons: uniqueStrings([
          contextChanged ? 'strategy_terminal_context_changed' : '',
          materialEvidenceChanged ? 'strategy_terminal_material_evidence_changed' : '',
          todayKey >= reeligibleOnDayKey ? 'strategy_terminal_cooldown_completed' : '',
        ]),
      });
    }

    if (previous.lifecycle?.lastEvaluatedDayKey === todayKey) {
      return previous;
    }

    return createBrainStrategy({
      ...previous,
      generatedForDayKey: todayKey,
      lifecycle: {
        ...previous.lifecycle,
        lastEvaluatedDayKey: todayKey,
        reeligibleOnDayKey,
        reasons: uniqueStrings([
          ...(previous.lifecycle?.reasons || []),
          'strategy_terminal_cooldown_active',
        ]),
      },
    });
  }

  if (!previousIsActive) {
    if (currentIsActive) {
      return startStrategy({ plannedStrategy: current, previousStrategy: previous, todayKey });
    }

    return createBrainStrategy({
      ...current,
      lifecycle: {
        event: current.status === BRAIN_STRATEGY_STATUSES.blocked
          ? BRAIN_STRATEGY_LIFECYCLE_EVENTS.blocked
          : BRAIN_STRATEGY_LIFECYCLE_EVENTS.inactive,
        lastEvaluatedDayKey: todayKey,
        reasons: [
          current.status === BRAIN_STRATEGY_STATUSES.blocked
            ? 'strategy_lifecycle_blocked'
            : 'strategy_lifecycle_inactive',
        ],
      },
    });
  }

  if (previous?.lifecycle?.lastEvaluatedDayKey === todayKey) {
    if (currentIsActive && current.strategyId === previous.strategyId) {
      const sameDayCompletion = evaluateCompletion({
        strategy: previous,
        dailyLogs,
        todayKey,
        strategyProgress,
      });

      if (sameDayCompletion.isComplete) {
        return continueStrategy({
          previousStrategy: previous,
          plannedStrategy: current,
          dailyLogs,
          todayKey,
          strategyProgress,
        });
      }

      return createBrainStrategy({
        ...current,
        review: previous.review,
        lifecycle: previous.lifecycle,
      });
    }
    if (!currentIsActive || shouldHoldPrevious({ previousStrategy: previous, plannedStrategy: current, todayKey })) {
      return createBrainStrategy(previous);
    }
  }

  const invalidationReasons = currentIsActive
    ? getInvalidationReasons(previous, current)
    : [];

  if (invalidationReasons.length) {
    return startStrategy({
      plannedStrategy: current,
      previousStrategy: previous,
      todayKey,
      event: BRAIN_STRATEGY_LIFECYCLE_EVENTS.replaced,
      invalidationReasons,
    });
  }

  const completion = evaluateCompletion({
    strategy: previous,
    dailyLogs,
    todayKey,
    strategyProgress,
  });

  if (completion.isComplete) {
    return continueStrategy({
      previousStrategy: previous,
      plannedStrategy: currentIsActive ? current : null,
      dailyLogs,
      todayKey,
      strategyProgress,
    });
  }

  if (!currentIsActive) {
    const reviewDayKey = getReviewDayKey(
      previous,
      previous?.lifecycle?.startedOnDayKey || previous?.generatedForDayKey
    );
    if (reviewDayKey && todayKey >= reviewDayKey) {
      return createBrainStrategy({
        ...previous,
        status: BRAIN_STRATEGY_STATUSES.invalidated,
        generatedForDayKey: todayKey,
        blockedReasons: uniqueStrings([
          ...(previous?.blockedReasons || []),
          'strategy_evidence_unavailable_at_review',
        ]),
        lifecycle: buildLifecycle({
          event: BRAIN_STRATEGY_LIFECYCLE_EVENTS.invalidated,
          strategy: previous,
          todayKey,
          startedOnDayKey: previous?.lifecycle?.startedOnDayKey || previous?.generatedForDayKey,
          previousStrategy: previous,
          evidenceTrend: BRAIN_STRATEGY_EVIDENCE_TRENDS.weakened,
          continuationCount: Number(previous?.lifecycle?.continuationCount || 0),
          weakEvidenceDays: Number(previous?.lifecycle?.weakEvidenceDays || 0) + 1,
          terminalOnDayKey: todayKey,
          reeligibleOnDayKey: addDaysToDayKey(todayKey, BRAIN_STRATEGY_TERMINAL_COOLDOWN_DAYS),
          terminalEvidenceFingerprint: String(previous?.source?.evidenceFingerprint || ''),
          terminalMaterialEvidenceFingerprint: String(
            previous?.source?.materialEvidenceFingerprint || ''
          ),
          completion,
          invalidationReasons: ['strategy_evidence_unavailable_at_review'],
          replacementAllowed: true,
          hysteresisReasons: ['strategy_review_window_expired'],
          reasons: ['strategy_invalidated_without_current_recommendation'],
        }),
      });
    }

    return continueStrategy({
      previousStrategy: previous,
      plannedStrategy: null,
      dailyLogs,
      todayKey,
      strategyProgress,
      event: BRAIN_STRATEGY_LIFECYCLE_EVENTS.held,
      reason: 'strategy_current_recommendation_temporarily_unavailable',
    });
  }

  if (current.strategyId === previous.strategyId) {
    return continueStrategy({
      previousStrategy: previous,
      plannedStrategy: current,
      dailyLogs,
      todayKey,
      strategyProgress,
    });
  }

  if (shouldHoldPrevious({ previousStrategy: previous, plannedStrategy: current, todayKey })) {
    return continueStrategy({
      previousStrategy: previous,
      plannedStrategy: current,
      dailyLogs,
      todayKey,
      strategyProgress,
      event: BRAIN_STRATEGY_LIFECYCLE_EVENTS.held,
      reason: 'strategy_candidate_change_held_for_hysteresis',
    });
  }

  return startStrategy({
    plannedStrategy: current,
    previousStrategy: previous,
    todayKey,
    event: BRAIN_STRATEGY_LIFECYCLE_EVENTS.replaced,
  });
}
