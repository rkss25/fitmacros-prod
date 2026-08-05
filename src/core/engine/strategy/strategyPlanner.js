import { addDaysToDayKey } from '../../../lib/utils/date.js';
import {
  normalizeBrainConfidence,
  scoreBrainConfidence,
} from '../evidence/evidenceScoring.js';
import {
  BRAIN_MEMORY_CLASSIFICATIONS,
  BRAIN_MEMORY_STATUSES,
  BRAIN_MEMORY_TYPES,
} from '../memory/memoryTypes.js';
import {
  buildEmptyBrainStrategy,
  createBrainStrategy,
} from './strategyContract.js';
import {
  BRAIN_STRATEGY_ACTION_TYPES,
  BRAIN_STRATEGY_OBJECTIVES,
  BRAIN_STRATEGY_REVIEW_TRIGGERS,
  BRAIN_STRATEGY_STATUSES,
  BRAIN_STRATEGY_VERSION,
} from './strategyTypes.js';

const MANUAL_TARGET_SOURCES = new Set([
  'manual',
  'manual_override',
  'user',
  'user_override',
  'custom',
]);

const MEMORY_SUPPORT = Object.freeze({
  [BRAIN_MEMORY_TYPES.recurringLoggingGap]: {
    objective: BRAIN_STRATEGY_OBJECTIVES.improveLoggingConsistency,
    actionType: BRAIN_STRATEGY_ACTION_TYPES.completeDailyLogging,
    successType: 'complete_logging_days',
    targetValue: 5,
    unit: 'days',
    priority: 78,
  },
  [BRAIN_MEMORY_TYPES.recurringWeekendDrift]: {
    objective: BRAIN_STRATEGY_OBJECTIVES.stabilizeWeekendExecution,
    actionType: BRAIN_STRATEGY_ACTION_TYPES.planWeekendExecution,
    successType: 'weekend_execution_reviewed',
    targetValue: 1,
    unit: 'review',
    priority: 74,
  },
  [BRAIN_MEMORY_TYPES.recurringProteinMiss]: {
    objective: BRAIN_STRATEGY_OBJECTIVES.protectProteinExecution,
    actionType: BRAIN_STRATEGY_ACTION_TYPES.protectProteinTarget,
    successType: 'protein_target_days',
    targetValue: 5,
    unit: 'days',
    priority: 72,
  },
  [BRAIN_MEMORY_TYPES.recurringFatCrowding]: {
    objective: BRAIN_STRATEGY_OBJECTIVES.reduceFatCrowding,
    actionType: BRAIN_STRATEGY_ACTION_TYPES.reduceFatCrowding,
    successType: 'fat_crowding_reduction_days',
    targetValue: 5,
    unit: 'days',
    priority: 70,
  },
  [BRAIN_MEMORY_TYPES.recurringCalorieOvershoot]: {
    objective: BRAIN_STRATEGY_OBJECTIVES.reduceCalorieOvershoot,
    actionType: BRAIN_STRATEGY_ACTION_TYPES.reduceCalorieOvershoot,
    successType: 'calorie_target_days',
    targetValue: 5,
    unit: 'days',
    priority: 68,
  },
  [BRAIN_MEMORY_TYPES.stableTargetExecution]: {
    objective: BRAIN_STRATEGY_OBJECTIVES.preserveConsistentExecution,
    actionType: BRAIN_STRATEGY_ACTION_TYPES.preserveCurrentExecution,
    successType: 'stable_execution_days',
    targetValue: 5,
    unit: 'days',
    priority: 60,
  },
  [BRAIN_MEMORY_TYPES.consistentProteinExecution]: {
    objective: BRAIN_STRATEGY_OBJECTIVES.preserveConsistentExecution,
    actionType: BRAIN_STRATEGY_ACTION_TYPES.preserveCurrentExecution,
    successType: 'protein_target_days',
    targetValue: 5,
    unit: 'days',
    priority: 58,
  },
});

function uniqueStrings(values = []) {
  return Array.from(new Set((Array.isArray(values) ? values : []).filter(Boolean).map(String)));
}

function toStableHash(value = '') {
  let hash = 2166136261;
  for (const character of String(value)) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

function getRecommendationType(recommendations = null, adaptive = null) {
  return String(
    recommendations?.primary?.type
    || adaptive?.recommendation?.type
    || ''
  ).trim();
}

function getPrimaryCandidate(recommendations = null, recommendationType = '') {
  const selected = Array.isArray(recommendations?.selectedCandidates)
    ? recommendations.selectedCandidates
    : [];
  return selected.find((candidate) => candidate?.payload?.type === recommendationType)
    || selected[0]
    || null;
}

function isManualTargetSource(source = '') {
  return MANUAL_TARGET_SOURCES.has(String(source || '').trim().toLowerCase());
}

function buildStrategyId({
  primaryObjective = '',
  supportingObjectives = [],
  recommendationType = '',
  activeTarget = null,
  programPhase = null,
} = {}) {
  const signature = JSON.stringify({
    version: BRAIN_STRATEGY_VERSION,
    primaryObjective,
    supportingObjectives: [...supportingObjectives].sort(),
    recommendationType,
    activeTarget: {
      kcal: Number(activeTarget?.kcal || 0),
      proteinG: Number(activeTarget?.proteinG || 0),
      carbsG: Number(activeTarget?.carbsG || 0),
      fatG: Number(activeTarget?.fatG || 0),
      goal: String(activeTarget?.goal || ''),
      source: String(activeTarget?.source || ''),
      effectiveDate: String(activeTarget?.effectiveDate || activeTarget?.effectiveFromDayKey || ''),
    },
    programPhase: {
      id: String(programPhase?.phaseId || programPhase?.id || ''),
      type: String(programPhase?.phaseType || ''),
      startDayKey: String(programPhase?.startDayKey || ''),
    },
  });

  return `strategy.${primaryObjective || 'inactive'}.${toStableHash(signature)}`;
}


function buildTargetFingerprint(activeTarget = null) {
  if (!activeTarget) return '';

  return `target.${toStableHash(JSON.stringify({
    targetId: String(activeTarget?.targetId || activeTarget?.id || ''),
    kcal: Number(activeTarget?.kcal || 0),
    proteinG: Number(activeTarget?.proteinG || 0),
    carbsG: Number(activeTarget?.carbsG || 0),
    fatG: Number(activeTarget?.fatG || 0),
    goal: String(activeTarget?.goal || ''),
    source: String(activeTarget?.source || ''),
    effectiveDate: String(activeTarget?.effectiveDate || activeTarget?.effectiveFromDayKey || ''),
  }))}`;
}

function buildProgramPhaseFingerprint(programPhase = null) {
  if (!programPhase) return '';

  return `phase.${toStableHash(JSON.stringify({
    id: String(programPhase?.phaseId || programPhase?.id || ''),
    type: String(programPhase?.phaseType || ''),
    status: String(programPhase?.status || ''),
    startDayKey: String(programPhase?.startDayKey || ''),
    endDayKey: String(programPhase?.endDayKey || ''),
    targetId: String(programPhase?.targetId || ''),
  }))}`;
}

function buildStrategyEvidenceFingerprint({
  recommendationType = '',
  confidenceScore = 0,
  evidenceIds = [],
  signalIds = [],
  decisionIds = [],
  memory = null,
} = {}) {
  return `evidence.${toStableHash(JSON.stringify({
    recommendationType,
    confidenceScore: Number(confidenceScore || 0),
    evidenceIds: uniqueStrings(evidenceIds).sort(),
    signalIds: uniqueStrings(signalIds).sort(),
    decisionIds: uniqueStrings(decisionIds).sort(),
    memoryFingerprint: String(memory?.durability?.sourceFingerprint || ''),
  }))}`;
}

function buildMaterialEvidenceFingerprint({
  recommendationType = '',
  evidenceIds = [],
  signalIds = [],
  decisionIds = [],
  memoryPatternTypes = [],
} = {}) {
  return `material.${toStableHash(JSON.stringify({
    recommendationType,
    evidenceIds: uniqueStrings(evidenceIds).sort(),
    signalIds: uniqueStrings(signalIds).sort(),
    decisionIds: uniqueStrings(decisionIds).sort(),
    memoryPatternTypes: uniqueStrings(memoryPatternTypes).sort(),
  }))}`;
}

function getEligibleMemoryPattern(memory = null) {
  const patterns = Array.isArray(memory?.patterns) ? memory.patterns.filter(Boolean) : [];
  const guidancePrimaryRisk = String(memory?.guidance?.primaryRiskType || '');
  const guidancePrimaryStrength = String(memory?.guidance?.primaryStrengthType || '');

  const eligible = patterns.filter((pattern) => (
    pattern?.status === BRAIN_MEMORY_STATUSES.active
    && pattern?.canInformFutureGuidance
    && MEMORY_SUPPORT[pattern?.type]
  ));

  return eligible.find((pattern) => pattern.type === guidancePrimaryRisk)
    || eligible.find((pattern) => pattern.classification === BRAIN_MEMORY_CLASSIFICATIONS.risk)
    || eligible.find((pattern) => pattern.type === guidancePrimaryStrength)
    || eligible.find((pattern) => pattern.classification === BRAIN_MEMORY_CLASSIFICATIONS.strength)
    || null;
}

function buildMemorySupport(memory = null, primaryObjective = '') {
  const pattern = getEligibleMemoryPattern(memory);
  const definition = pattern ? MEMORY_SUPPORT[pattern.type] : null;

  if (!pattern || !definition || definition.objective === primaryObjective) {
    return {
      supportingObjectives: [],
      actions: [],
      successCriteria: [],
      evidenceIds: [],
      signalIds: [],
      memoryPatternTypes: [],
    };
  }

  return {
    supportingObjectives: [definition.objective],
    actions: [{
      id: `strategy.action.memory.${pattern.type}`,
      type: definition.actionType,
      priority: definition.priority,
      parameters: {
        memoryPatternType: pattern.type,
        horizonDays: 7,
      },
      reasons: [`strategy_memory_support_${pattern.type}`],
      evidenceIds: pattern.evidenceIds || [],
      signalIds: pattern.signalIds || [],
    }],
    successCriteria: [{
      id: `strategy.success.memory.${pattern.type}`,
      type: definition.successType,
      targetValue: definition.targetValue,
      unit: definition.unit,
      direction: 'at_least',
      source: 'brain_memory',
      trackingMode: 'advisory',
      reasons: [`strategy_memory_success_${pattern.type}`],
    }],
    evidenceIds: pattern.evidenceIds || [],
    signalIds: pattern.signalIds || [],
    memoryPatternTypes: [pattern.type],
  };
}

function buildBaseDefinition({ recommendationType = '', suggestedAdjustment = null } = {}) {
  if (recommendationType === 'fix_target_first') {
    return {
      primaryObjective: BRAIN_STRATEGY_OBJECTIVES.repairTargetSetup,
      horizonDays: 3,
      actions: [
        {
          type: BRAIN_STRATEGY_ACTION_TYPES.reviewTargetSetup,
          priority: 100,
          requiresUserDecision: true,
          parameters: {
            reviewTopic: 'active_target_setup',
            suggestedAdjustmentType: String(suggestedAdjustment?.type || ''),
          },
          reasons: ['strategy_target_setup_requires_review'],
        },
        {
          type: BRAIN_STRATEGY_ACTION_TYPES.pauseAdaptiveTargetChanges,
          priority: 90,
          parameters: { until: 'target_review_completed' },
          reasons: ['strategy_no_adaptive_change_before_target_repair'],
        },
      ],
      successCriteria: [{
        type: 'target_setup_review_completed',
        targetValue: 1,
        unit: 'review',
        direction: 'at_least',
        reasons: ['strategy_target_setup_must_be_valid_before_reassessment'],
      }],
      review: {
        trigger: BRAIN_STRATEGY_REVIEW_TRIGGERS.afterTargetReview,
        threshold: 1,
        unit: 'review',
        reasons: ['strategy_review_after_target_setup_decision'],
      },
      reasons: ['strategy_selected_from_fix_target_first'],
    };
  }

  if (recommendationType === 'improve_logging_first') {
    return {
      primaryObjective: BRAIN_STRATEGY_OBJECTIVES.improveLoggingConsistency,
      horizonDays: 7,
      actions: [
        {
          type: BRAIN_STRATEGY_ACTION_TYPES.completeDailyLogging,
          priority: 100,
          parameters: { minimumCompleteDays: 5, horizonDays: 7 },
          reasons: ['strategy_logging_evidence_needed_before_adjustment'],
        },
        {
          type: BRAIN_STRATEGY_ACTION_TYPES.holdCurrentTargets,
          priority: 85,
          parameters: { horizonDays: 7 },
          reasons: ['strategy_hold_targets_while_logging_quality_improves'],
        },
      ],
      successCriteria: [
        {
          type: 'complete_logging_days',
          targetValue: 5,
          unit: 'days',
          direction: 'at_least',
          reasons: ['strategy_minimum_complete_logging_days'],
        },
        {
          type: 'logging_coverage_percent',
          targetValue: 70,
          unit: 'percent',
          direction: 'at_least',
          reasons: ['strategy_minimum_logging_coverage'],
        },
      ],
      review: {
        trigger: BRAIN_STRATEGY_REVIEW_TRIGGERS.afterCompleteLoggingDays,
        threshold: 5,
        unit: 'logged_days',
        reasons: ['strategy_review_after_five_complete_logging_days'],
      },
      reasons: ['strategy_selected_from_improve_logging_first'],
    };
  }

  if (recommendationType === 'consider_raising_calories') {
    return buildAdjustmentReviewDefinition({
      primaryObjective: BRAIN_STRATEGY_OBJECTIVES.evaluateCalorieIncrease,
      recommendationType,
      suggestedAdjustment,
      direction: 'increase',
    });
  }

  if (recommendationType === 'consider_lowering_calories') {
    return buildAdjustmentReviewDefinition({
      primaryObjective: BRAIN_STRATEGY_OBJECTIVES.evaluateCalorieDecrease,
      recommendationType,
      suggestedAdjustment,
      direction: 'decrease',
    });
  }

  if (recommendationType === 'consider_revised_recommendation') {
    return buildAdjustmentReviewDefinition({
      primaryObjective: BRAIN_STRATEGY_OBJECTIVES.reviewTargetAlignment,
      recommendationType,
      suggestedAdjustment,
      direction: 'realign',
    });
  }

  if (recommendationType === 'keep_current_target') {
    return {
      primaryObjective: BRAIN_STRATEGY_OBJECTIVES.stabilizeCurrentTargets,
      horizonDays: 7,
      actions: [{
        type: BRAIN_STRATEGY_ACTION_TYPES.holdCurrentTargets,
        priority: 100,
        parameters: { horizonDays: 7 },
        reasons: ['strategy_current_targets_are_viable'],
      }],
      successCriteria: [
        {
          type: 'review_window_completed',
          targetValue: 7,
          unit: 'days',
          direction: 'at_least',
          reasons: ['strategy_complete_stable_review_window'],
        },
        {
          type: 'unreviewed_target_changes',
          targetValue: 0,
          unit: 'changes',
          direction: 'at_most',
          reasons: ['strategy_no_unreviewed_target_change'],
        },
      ],
      review: {
        trigger: BRAIN_STRATEGY_REVIEW_TRIGGERS.afterCalendarDays,
        threshold: 7,
        unit: 'days',
        reasons: ['strategy_review_after_stable_window'],
      },
      reasons: ['strategy_selected_from_keep_current_target'],
    };
  }

  return null;
}

function buildAdjustmentReviewDefinition({
  primaryObjective,
  recommendationType,
  suggestedAdjustment,
  direction,
}) {
  return {
    primaryObjective,
    horizonDays: 7,
    actions: [
      {
        type: BRAIN_STRATEGY_ACTION_TYPES.reviewSuggestedAdjustment,
        priority: 100,
        requiresUserDecision: true,
        parameters: {
          reviewTopic: 'active_target',
          direction,
          recommendationType,
          suggestedAdjustmentType: String(suggestedAdjustment?.type || ''),
          suggestedChanges: suggestedAdjustment?.changes || null,
        },
        reasons: [`strategy_${recommendationType}_requires_user_review`],
      },
      {
        type: BRAIN_STRATEGY_ACTION_TYPES.holdCurrentTargetsUntilReview,
        priority: 90,
        parameters: { until: 'target_review_completed' },
        reasons: ['strategy_no_automatic_target_change'],
      },
    ],
    successCriteria: [{
      type: 'target_review_completed',
      targetValue: 1,
      unit: 'review',
      direction: 'at_least',
      reasons: ['strategy_target_change_requires_user_decision'],
    }],
    review: {
      trigger: BRAIN_STRATEGY_REVIEW_TRIGGERS.afterTargetReview,
      threshold: 1,
      unit: 'review',
      reasons: ['strategy_review_after_target_decision'],
    },
    reasons: [`strategy_selected_from_${recommendationType}`],
  };
}

function resolveConfidence({ recommendationType = '', candidate = null, adaptive = null, execution = null } = {}) {
  const rawConfidence = candidate?.confidence
    || adaptive?.targetAnalysis?.confidence?.label
    || adaptive?.viability?.status
    || 'none';
  let confidence = normalizeBrainConfidence(rawConfidence, 'none');

  if (recommendationType === 'improve_logging_first' || recommendationType === 'fix_target_first') {
    confidence = ['high', 'moderate'].includes(confidence) ? 'low' : confidence;
  }

  if (
    !['improve_logging_first', 'fix_target_first'].includes(recommendationType)
    && execution?.reliability
    && !execution.reliability.canJudgeExecution
  ) {
    confidence = ['high', 'moderate'].includes(confidence) ? 'low' : confidence;
  }

  return {
    confidence,
    confidenceScore: scoreBrainConfidence(confidence),
  };
}

function collectRecommendationTrace(recommendations = null, candidate = null) {
  return {
    evidenceIds: uniqueStrings([
      ...(recommendations?.evidence?.evidenceIds || []),
      ...(candidate?.evidenceIds || []),
    ]),
    signalIds: uniqueStrings([
      ...(recommendations?.evidence?.signalIds || []),
      ...(candidate?.signalIds || []),
    ]),
    decisionIds: uniqueStrings([
      ...(recommendations?.evidence?.decisionIds || []),
      candidate?.decisionId,
      candidate?.decision?.id,
    ]),
  };
}

export function buildEngineStrategyState({
  recommendations = null,
  adaptive = null,
  memory = null,
  targets = null,
  context = null,
  execution = null,
  metabolism = null,
  programPhase = null,
  todayKey = '',
} = {}) {
  const recommendationType = getRecommendationType(recommendations, adaptive);

  if (!recommendationType) {
    return buildEmptyBrainStrategy();
  }

  const candidate = getPrimaryCandidate(recommendations, recommendationType);
  const baseDefinition = buildBaseDefinition({
    recommendationType,
    suggestedAdjustment: recommendations?.suggestedAdjustment || adaptive?.suggestedAdjustment || null,
  });

  if (!baseDefinition) {
    return createBrainStrategy({
      status: BRAIN_STRATEGY_STATUSES.blocked,
      generatedForDayKey: todayKey,
      confidence: 'none',
      confidenceScore: 0,
      reasons: ['strategy_recommendation_type_not_supported'],
      blockedReasons: [`strategy_unsupported_recommendation_${recommendationType}`],
      source: { recommendationType },
    });
  }

  const activeTarget = targets?.active || context?.target?.active || null;
  const activeProgramPhase = programPhase?.active || context?.programPhase?.active || null;
  const memorySupport = buildMemorySupport(memory, baseDefinition.primaryObjective);
  const trace = collectRecommendationTrace(recommendations, candidate);
  const confidenceState = resolveConfidence({ recommendationType, candidate, adaptive, execution });
  const horizonDays = baseDefinition.horizonDays;
  const fallbackDayKey = addDaysToDayKey(todayKey, horizonDays);
  const supportingObjectives = memorySupport.supportingObjectives;
  const strategyId = buildStrategyId({
    primaryObjective: baseDefinition.primaryObjective,
    supportingObjectives,
    recommendationType,
    activeTarget,
    programPhase: activeProgramPhase,
  });
  const targetSource = String(activeTarget?.source || context?.target?.source || '').trim();
  const goal = String(activeTarget?.goal || targets?.recommended?.goal || '').trim();
  const memoryPatternTypes = memorySupport.memoryPatternTypes;
  const targetFingerprint = buildTargetFingerprint(activeTarget);
  const programPhaseFingerprint = buildProgramPhaseFingerprint(activeProgramPhase);
  const evidenceFingerprint = buildStrategyEvidenceFingerprint({
    recommendationType,
    confidenceScore: confidenceState.confidenceScore,
    evidenceIds: [...trace.evidenceIds, ...memorySupport.evidenceIds],
    signalIds: [...trace.signalIds, ...memorySupport.signalIds],
    decisionIds: trace.decisionIds,
    memory,
  });
  const materialEvidenceFingerprint = buildMaterialEvidenceFingerprint({
    recommendationType,
    evidenceIds: [...trace.evidenceIds, ...memorySupport.evidenceIds],
    signalIds: [...trace.signalIds, ...memorySupport.signalIds],
    decisionIds: trace.decisionIds,
    memoryPatternTypes,
  });

  return createBrainStrategy({
    status: BRAIN_STRATEGY_STATUSES.active,
    strategyId,
    generatedForDayKey: todayKey,
    horizonDays,
    primaryObjective: baseDefinition.primaryObjective,
    supportingObjectives,
    actions: [
      ...baseDefinition.actions.map((action, index) => ({
        ...action,
        id: action.id || `strategy.action.${baseDefinition.primaryObjective}.${index + 1}`,
        evidenceIds: trace.evidenceIds,
        signalIds: trace.signalIds,
      })),
      ...memorySupport.actions,
    ],
    successCriteria: [
      ...baseDefinition.successCriteria.map((criterion, index) => ({
        ...criterion,
        id: criterion.id || `strategy.success.${baseDefinition.primaryObjective}.${index + 1}`,
      })),
      ...memorySupport.successCriteria,
    ],
    review: {
      ...baseDefinition.review,
      dayKey: fallbackDayKey,
      fallbackDayKey,
    },
    confidence: confidenceState.confidence,
    confidenceScore: confidenceState.confidenceScore,
    evidenceIds: uniqueStrings([...trace.evidenceIds, ...memorySupport.evidenceIds]),
    signalIds: uniqueStrings([...trace.signalIds, ...memorySupport.signalIds]),
    decisionIds: trace.decisionIds,
    reasons: uniqueStrings([
      ...baseDefinition.reasons,
      memoryPatternTypes.length ? 'strategy_includes_guarded_memory_support' : '',
      metabolism?.canTriggerTargetChangeAlone === false ? 'strategy_observed_tdee_not_authoritative' : '',
    ]),
    blockedReasons: [],
    source: {
      recommendationType,
      targetId: String(activeTarget?.targetId || activeTarget?.id || '').trim(),
      targetFingerprint,
      programPhaseFingerprint,
      evidenceFingerprint,
      materialEvidenceFingerprint,
      targetSource,
      goal,
      programPhaseId: String(activeProgramPhase?.phaseId || activeProgramPhase?.id || '').trim(),
      programPhaseType: String(activeProgramPhase?.phaseType || '').trim(),
      memoryPatternTypes,
    },
    guardrails: {
      respectsActiveTarget: true,
      manualTargetProtected: isManualTargetSource(targetSource),
      canAutoApplyTargetChange: false,
      canTriggerTargetChangeAlone: false,
      memoryCanCreateStrategyAlone: false,
      observedTdeeCanCreateStrategyAlone: false,
    },
    persistence: {
      required: false,
      schemaChangeRequired: false,
      mode: 'transient_lifecycle_recompute',
      reasons: ['strategy_phase7b_not_persisted'],
    },
  });
}
