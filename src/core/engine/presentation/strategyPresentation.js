import {
  BRAIN_STRATEGY_ACTION_TYPES,
  BRAIN_STRATEGY_OBJECTIVES,
  BRAIN_STRATEGY_REVIEW_TRIGGERS,
  BRAIN_STRATEGY_STATUSES,
} from '../strategy/strategyTypes.js';
import {
  BRAIN_STRATEGY_EVIDENCE_TRENDS,
  BRAIN_STRATEGY_LIFECYCLE_EVENTS,
} from '../strategy/strategyLifecycleTypes.js';
import { getStrategySemanticFamily } from './strategyConflictPolicy.js';

const OBJECTIVE_TITLES = Object.freeze({
  [BRAIN_STRATEGY_OBJECTIVES.repairTargetSetup]: 'Repair the active target setup',
  [BRAIN_STRATEGY_OBJECTIVES.improveLoggingConsistency]: 'Build a complete logging week',
  [BRAIN_STRATEGY_OBJECTIVES.evaluateCalorieIncrease]: 'Review a possible calorie increase',
  [BRAIN_STRATEGY_OBJECTIVES.evaluateCalorieDecrease]: 'Review a possible calorie decrease',
  [BRAIN_STRATEGY_OBJECTIVES.reviewTargetAlignment]: 'Review target alignment',
  [BRAIN_STRATEGY_OBJECTIVES.stabilizeCurrentTargets]: 'Keep the current target steady',
  [BRAIN_STRATEGY_OBJECTIVES.stabilizeWeekendExecution]: 'Stabilize weekend execution',
  [BRAIN_STRATEGY_OBJECTIVES.protectProteinExecution]: 'Protect protein execution',
  [BRAIN_STRATEGY_OBJECTIVES.reduceFatCrowding]: 'Reduce fat crowding',
  [BRAIN_STRATEGY_OBJECTIVES.reduceCalorieOvershoot]: 'Reduce calorie overshoot',
  [BRAIN_STRATEGY_OBJECTIVES.preserveConsistentExecution]: 'Preserve the current execution pattern',
});

function normalizeList(value) {
  return Array.isArray(value) ? value.filter(Boolean) : [];
}

function formatNumber(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return '';
  return Number.isInteger(numeric) ? String(numeric) : numeric.toFixed(1);
}

function getObjectiveTitle(objective = '') {
  return OBJECTIVE_TITLES[objective] || 'Follow the current coaching plan';
}

function getLifecycleStatusLabel(strategy = null) {
  const event = strategy?.lifecycle?.event;

  if (event === BRAIN_STRATEGY_LIFECYCLE_EVENTS.held) return 'Holding';
  if (event === BRAIN_STRATEGY_LIFECYCLE_EVENTS.replaced) return 'Updated';
  return 'In progress';
}

function getStrategyTone(strategy = null) {
  if (strategy?.lifecycle?.evidenceTrend === BRAIN_STRATEGY_EVIDENCE_TRENDS.weakened) {
    return 'warning';
  }

  if (
    strategy?.primaryObjective === BRAIN_STRATEGY_OBJECTIVES.repairTargetSetup
    || strategy?.primaryObjective === BRAIN_STRATEGY_OBJECTIVES.evaluateCalorieIncrease
    || strategy?.primaryObjective === BRAIN_STRATEGY_OBJECTIVES.evaluateCalorieDecrease
  ) {
    return 'warning';
  }

  if (
    strategy?.primaryObjective === BRAIN_STRATEGY_OBJECTIVES.stabilizeCurrentTargets
    || strategy?.primaryObjective === BRAIN_STRATEGY_OBJECTIVES.preserveConsistentExecution
  ) {
    return 'positive';
  }

  return 'info';
}

function buildSuggestedAdjustmentText(parameters = {}) {
  const changes = parameters?.suggestedChanges;
  if (!changes || typeof changes !== 'object' || Array.isArray(changes)) {
    return 'Review the suggested target adjustment before deciding whether it fits your plan.';
  }

  const parts = [];
  const calorieValue = formatNumber(changes.kcal);
  const proteinValue = formatNumber(changes.proteinG);
  const carbsValue = formatNumber(changes.carbsG);
  const fatValue = formatNumber(changes.fatG);

  if (calorieValue) parts.push(`${calorieValue} kcal`);
  if (proteinValue) parts.push(`${proteinValue}g protein`);
  if (carbsValue) parts.push(`${carbsValue}g carbs`);
  if (fatValue) parts.push(`${fatValue}g fat`);

  return parts.length
    ? `Review the suggested setup of ${parts.join(', ')} before deciding whether it fits your plan.`
    : 'Review the suggested target adjustment before deciding whether it fits your plan.';
}

function buildActionText(action = null) {
  const parameters = action?.parameters || {};

  switch (action?.type) {
    case BRAIN_STRATEGY_ACTION_TYPES.reviewTargetSetup:
      return 'Review the active calorie and macro setup before relying on further adaptive changes.';
    case BRAIN_STRATEGY_ACTION_TYPES.pauseAdaptiveTargetChanges:
      return 'Keep adaptive target changes paused until the target review is complete.';
    case BRAIN_STRATEGY_ACTION_TYPES.completeDailyLogging: {
      const minimumDays = formatNumber(parameters.minimumCompleteDays) || '5';
      const horizonDays = formatNumber(parameters.horizonDays) || '7';
      return `Complete each day of logging and aim for at least ${minimumDays} complete days within the next ${horizonDays} days.`;
    }
    case BRAIN_STRATEGY_ACTION_TYPES.holdCurrentTargets:
      return 'Keep the current targets unchanged while fitmacros gathers a clearer execution pattern.';
    case BRAIN_STRATEGY_ACTION_TYPES.holdCurrentTargetsUntilReview:
      return 'Keep the current targets unchanged until the suggested adjustment has been reviewed.';
    case BRAIN_STRATEGY_ACTION_TYPES.reviewSuggestedAdjustment:
      return buildSuggestedAdjustmentText(parameters);
    case BRAIN_STRATEGY_ACTION_TYPES.planWeekendExecution:
      return 'Plan weekend meals before the day starts so recurring weekend drift is easier to control.';
    case BRAIN_STRATEGY_ACTION_TYPES.protectProteinTarget:
      return 'Protect the protein target earlier in the day instead of trying to recover it late.';
    case BRAIN_STRATEGY_ACTION_TYPES.reduceFatCrowding:
      return 'Keep earlier meals leaner so fat does not crowd out the rest of the day.';
    case BRAIN_STRATEGY_ACTION_TYPES.reduceCalorieOvershoot:
      return 'Use a tighter meal plan to reduce repeated calorie overshoots.';
    case BRAIN_STRATEGY_ACTION_TYPES.preserveCurrentExecution:
      return 'Keep repeating the current execution pattern without changing the target.';
    default:
      return '';
  }
}

function buildActionPlanText(strategy = null) {
  const actions = normalizeList(strategy?.actions)
    .map(buildActionText)
    .filter(Boolean);

  if (!actions.length) {
    return 'Keep following the current active target while fitmacros gathers more evidence.';
  }

  return actions.join(' ');
}

function buildReasonText(strategy = null) {
  const recommendationType = strategy?.source?.recommendationType;
  let reason = '';

  if (recommendationType === 'fix_target_first') {
    reason = 'The active target setup needs review before adaptive coaching can judge progress safely.';
  } else if (recommendationType === 'improve_logging_first') {
    reason = 'The current range does not yet contain enough reliable execution evidence for a confident target decision.';
  } else if (recommendationType === 'consider_raising_calories') {
    reason = 'The current execution and outcome evidence supports reviewing a possible calorie increase, but the decision remains yours.';
  } else if (recommendationType === 'consider_lowering_calories') {
    reason = 'The current execution and outcome evidence supports reviewing a possible calorie decrease, but the decision remains yours.';
  } else if (recommendationType === 'consider_revised_recommendation') {
    reason = 'The active target and the current recommendation are far enough apart that review is safer than an automatic change.';
  } else if (recommendationType === 'keep_current_target') {
    reason = 'The current target remains viable, so stable execution is more useful than changing the plan now.';
  } else {
    reason = 'fitmacros selected this focus from the current recommendation and supporting evidence.';
  }

  const confidence = String(strategy?.confidence || '').replaceAll('_', ' ').trim();
  const trend = strategy?.lifecycle?.evidenceTrend;
  const additions = [];

  if (confidence && confidence !== 'none') {
    additions.push(`Confidence is ${confidence}.`);
  }

  if (trend === BRAIN_STRATEGY_EVIDENCE_TRENDS.strengthened) {
    additions.push('Supporting evidence is strengthening.');
  } else if (trend === BRAIN_STRATEGY_EVIDENCE_TRENDS.weakened) {
    additions.push('Supporting evidence has weakened, so the plan remains under review.');
  }

  if (strategy?.guardrails?.manualTargetProtected) {
    additions.push('Your manual target remains unchanged.');
  }

  return [reason, ...additions].join(' ');
}

function buildCriterionText(criterion = null) {
  const target = formatNumber(criterion?.targetValue);

  switch (criterion?.type) {
    case 'target_setup_review_completed':
      return 'the active target setup has been reviewed';
    case 'complete_logging_days':
      return `${target || '5'} complete logging days`;
    case 'logging_coverage_percent':
      return `at least ${target || '70'}% logging coverage`;
    case 'target_review_completed':
      return 'the suggested target adjustment has been reviewed';
    case 'review_window_completed':
      return `a ${target || '7'}-day stable review window`;
    case 'unreviewed_target_changes':
      return 'no unreviewed target changes';
    case 'weekend_execution_reviewed':
      return 'one reviewed weekend execution plan';
    case 'protein_target_days':
      return `${target || '5'} days near the protein target`;
    case 'fat_crowding_reduction_days':
      return `${target || '5'} days with less fat crowding`;
    case 'calorie_target_days':
      return `${target || '5'} days near the calorie target`;
    case 'stable_execution_days':
      return `${target || '5'} stable execution days`;
    default:
      return '';
  }
}

function buildProgressText(strategy = null) {
  const criteria = normalizeList(strategy?.successCriteria);
  const trackedCriteria = criteria
    .filter((criterion) => criterion?.trackingMode !== 'advisory')
    .map(buildCriterionText)
    .filter(Boolean);
  const advisoryCriteria = criteria
    .filter((criterion) => criterion?.trackingMode === 'advisory')
    .map(buildCriterionText)
    .filter(Boolean);

  if (!trackedCriteria.length && !advisoryCriteria.length) {
    return 'Progress will be reassessed from the next reliable execution window.';
  }

  const completion = strategy?.lifecycle?.completion || {};
  const satisfiedCount = normalizeList(completion.satisfiedCriterionIds).length;
  const pendingCount = normalizeList(completion.pendingCriterionIds).length;
  const totalTracked = satisfiedCount + pendingCount;
  const trackedSentence = trackedCriteria.length
    ? `Success means ${trackedCriteria.join(trackedCriteria.length > 1 ? ' and ' : '')}.`
    : 'No automatic completion criterion is active yet.';
  const progressSentence = totalTracked > 0
    ? ` ${satisfiedCount} of ${totalTracked} tracked criteria are currently satisfied.`
    : '';
  const advisorySentence = advisoryCriteria.length
    ? ` Supporting context to watch: ${advisoryCriteria.join(advisoryCriteria.length > 1 ? ' and ' : '')}.`
    : '';

  return `${trackedSentence}${progressSentence}${advisorySentence}`;
}

function buildReviewText(strategy = null) {
  const review = strategy?.review || {};
  const threshold = formatNumber(review.threshold);

  if (review.trigger === BRAIN_STRATEGY_REVIEW_TRIGGERS.afterCompleteLoggingDays) {
    return `Review point: after ${threshold || '5'} complete logging days.`;
  }

  if (review.trigger === BRAIN_STRATEGY_REVIEW_TRIGGERS.afterTargetReview) {
    return 'Review point: after the target review is completed.';
  }

  if (review.trigger === BRAIN_STRATEGY_REVIEW_TRIGGERS.afterCalendarDays) {
    return `Review point: after ${threshold || strategy?.horizonDays || '7'} stable days.`;
  }

  return 'Review point: when the current evidence window is complete.';
}

function isRenderableStrategy(strategy = null) {
  return Boolean(
    strategy
    && strategy.status === BRAIN_STRATEGY_STATUSES.active
    && strategy.strategyId
    && strategy.primaryObjective
  );
}

export function buildStrategySurfacePresentation(strategy = null) {
  if (!isRenderableStrategy(strategy)) {
    return {
      visible: false,
      strategyId: '',
      title: '',
      statusLabel: '',
      tone: 'neutral',
      todayCards: [],
      insightsCards: [],
    };
  }

  const strategyId = String(strategy.strategyId);
  const title = `Current focus: ${getObjectiveTitle(strategy.primaryObjective)}`;
  const statusLabel = getLifecycleStatusLabel(strategy);
  const tone = getStrategyTone(strategy);
  const actionText = buildActionPlanText(strategy);
  const reasonText = buildReasonText(strategy);
  const progressText = buildProgressText(strategy);
  const reviewText = buildReviewText(strategy);
  const semanticFamily = getStrategySemanticFamily(strategy);
  const baseMetadata = {
    strategyOwned: true,
    strategyId,
    lifecycleEvent: strategy?.lifecycle?.event || '',
    semanticFamily,
    evidenceIds: strategy?.evidenceIds || [],
    signalIds: strategy?.signalIds || [],
  };

  return {
    visible: true,
    strategyId,
    title,
    statusLabel,
    tone,
    todayCards: [
      {
        id: `strategy-today-summary-${strategyId}`,
        title,
        description: `Do this now: ${actionText}`,
        statusLabel,
        tone,
        isSummary: true,
        ...baseMetadata,
      },
      {
        id: `strategy-today-review-${strategyId}`,
        description: reviewText,
        tone: 'info',
        ...baseMetadata,
      },
    ],
    insightsCards: [
      {
        id: `strategy-insights-summary-${strategyId}`,
        title,
        description: `Action plan: ${actionText}`,
        statusLabel,
        tone,
        isSummary: true,
        ...baseMetadata,
      },
      {
        id: `strategy-insights-reason-${strategyId}`,
        description: `Why this plan: ${reasonText}`,
        tone: 'info',
        ...baseMetadata,
      },
      {
        id: `strategy-insights-progress-${strategyId}`,
        description: `How progress is assessed: ${progressText}`,
        tone: 'info',
        ...baseMetadata,
      },
      {
        id: `strategy-insights-review-${strategyId}`,
        description: reviewText,
        tone: 'info',
        ...baseMetadata,
      },
    ],
  };
}
