export const BRAIN_STRATEGY_VERSION = 'brain_strategy_v1';

export const BRAIN_STRATEGY_STATUSES = Object.freeze({
  inactive: 'inactive',
  blocked: 'blocked',
  active: 'active',
  completed: 'completed',
  invalidated: 'invalidated',
});

export const BRAIN_STRATEGY_OBJECTIVES = Object.freeze({
  repairTargetSetup: 'repair_target_setup',
  improveLoggingConsistency: 'improve_logging_consistency',
  evaluateCalorieIncrease: 'evaluate_calorie_increase',
  evaluateCalorieDecrease: 'evaluate_calorie_decrease',
  reviewTargetAlignment: 'review_target_alignment',
  stabilizeCurrentTargets: 'stabilize_current_targets',
  stabilizeWeekendExecution: 'stabilize_weekend_execution',
  protectProteinExecution: 'protect_protein_execution',
  reduceFatCrowding: 'reduce_fat_crowding',
  reduceCalorieOvershoot: 'reduce_calorie_overshoot',
  preserveConsistentExecution: 'preserve_consistent_execution',
});

export const BRAIN_STRATEGY_ACTION_TYPES = Object.freeze({
  reviewTargetSetup: 'review_target_setup',
  pauseAdaptiveTargetChanges: 'pause_adaptive_target_changes',
  completeDailyLogging: 'complete_daily_logging',
  holdCurrentTargets: 'hold_current_targets',
  holdCurrentTargetsUntilReview: 'hold_current_targets_until_review',
  reviewSuggestedAdjustment: 'review_suggested_adjustment',
  planWeekendExecution: 'plan_weekend_execution',
  protectProteinTarget: 'protect_protein_target',
  reduceFatCrowding: 'reduce_fat_crowding',
  reduceCalorieOvershoot: 'reduce_calorie_overshoot',
  preserveCurrentExecution: 'preserve_current_execution',
});

export const BRAIN_STRATEGY_REVIEW_TRIGGERS = Object.freeze({
  none: 'none',
  afterCalendarDays: 'after_calendar_days',
  afterCompleteLoggingDays: 'after_complete_logging_days',
  afterTargetReview: 'after_target_review',
});
