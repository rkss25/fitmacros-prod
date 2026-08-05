import {
  clampEvidenceScore,
  normalizeBrainConfidence,
  normalizeEvidenceList,
} from '../evidence/evidenceScoring.js';
import {
  buildEmptyBrainStrategyLifecycle,
  createBrainStrategyLifecycle,
} from './strategyLifecycleContract.js';
import {
  BRAIN_STRATEGY_REVIEW_TRIGGERS,
  BRAIN_STRATEGY_STATUSES,
  BRAIN_STRATEGY_VERSION,
} from './strategyTypes.js';

const MAX_SUPPORTING_OBJECTIVES = 2;
const MAX_ACTIONS = 3;
const MAX_SUCCESS_CRITERIA = 4;

function uniqueStrings(values = []) {
  return Array.from(new Set(normalizeEvidenceList(values).map(String).map((value) => value.trim()).filter(Boolean)));
}

function normalizeRecord(value, fallback = {}) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : fallback;
}

function normalizeWholeNumber(value, fallback = 0, max = Number.MAX_SAFE_INTEGER) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  return Math.min(Math.max(Math.round(numeric), 0), max);
}

function normalizeStatus(value = '') {
  const normalized = String(value || '').trim();
  return Object.values(BRAIN_STRATEGY_STATUSES).includes(normalized)
    ? normalized
    : BRAIN_STRATEGY_STATUSES.inactive;
}

function normalizeReviewTrigger(value = '') {
  const normalized = String(value || '').trim();
  return Object.values(BRAIN_STRATEGY_REVIEW_TRIGGERS).includes(normalized)
    ? normalized
    : BRAIN_STRATEGY_REVIEW_TRIGGERS.none;
}

export function createBrainStrategyAction(input = {}) {
  const type = String(input.type || '').trim();
  if (!type) return null;

  return {
    id: String(input.id || `strategy.action.${type}`).trim(),
    type,
    priority: normalizeWholeNumber(input.priority, 0, 100),
    parameters: normalizeRecord(input.parameters),
    reasons: uniqueStrings(input.reasons),
    evidenceIds: uniqueStrings(input.evidenceIds),
    signalIds: uniqueStrings(input.signalIds),
    requiresUserDecision: Boolean(input.requiresUserDecision),
    canAutoApply: false,
    canChangeTargets: false,
  };
}

export function createBrainStrategySuccessCriterion(input = {}) {
  const type = String(input.type || '').trim();
  if (!type) return null;

  const numericTarget = Number(input.targetValue);

  return {
    id: String(input.id || `strategy.success.${type}`).trim(),
    type,
    targetValue: Number.isFinite(numericTarget) ? numericTarget : null,
    unit: String(input.unit || '').trim(),
    direction: String(input.direction || 'at_least').trim() || 'at_least',
    source: String(input.source || 'core_engine').trim() || 'core_engine',
    trackingMode: String(
      input.trackingMode
      || (input.source === 'brain_memory' ? 'advisory' : 'tracked')
    ).trim() === 'advisory' ? 'advisory' : 'tracked',
    reasons: uniqueStrings(input.reasons),
  };
}

export function buildEmptyBrainStrategy() {
  return {
    version: BRAIN_STRATEGY_VERSION,
    status: BRAIN_STRATEGY_STATUSES.inactive,
    strategyId: '',
    generatedForDayKey: '',
    horizonDays: 0,
    primaryObjective: '',
    supportingObjectives: [],
    actions: [],
    successCriteria: [],
    review: {
      trigger: BRAIN_STRATEGY_REVIEW_TRIGGERS.none,
      threshold: null,
      unit: '',
      dayKey: '',
      fallbackDayKey: '',
      reasons: [],
    },
    confidence: 'none',
    confidenceScore: 0,
    evidenceIds: [],
    signalIds: [],
    decisionIds: [],
    reasons: ['strategy_recommendation_unavailable'],
    blockedReasons: [],
    source: {
      recommendationType: '',
      targetId: '',
      targetFingerprint: '',
      programPhaseFingerprint: '',
      evidenceFingerprint: '',
      materialEvidenceFingerprint: '',
      targetSource: '',
      goal: '',
      programPhaseId: '',
      programPhaseType: '',
      memoryPatternTypes: [],
    },
    lifecycle: buildEmptyBrainStrategyLifecycle(),
    guardrails: {
      respectsActiveTarget: true,
      manualTargetProtected: false,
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
  };
}

export function createBrainStrategy(input = {}) {
  const empty = buildEmptyBrainStrategy();
  const confidence = normalizeBrainConfidence(input.confidence, 'none');
  const actions = normalizeEvidenceList(input.actions)
    .map(createBrainStrategyAction)
    .filter(Boolean)
    .sort((left, right) => right.priority - left.priority || left.id.localeCompare(right.id))
    .slice(0, MAX_ACTIONS);
  const successCriteria = normalizeEvidenceList(input.successCriteria)
    .map(createBrainStrategySuccessCriterion)
    .filter(Boolean)
    .slice(0, MAX_SUCCESS_CRITERIA);
  const review = normalizeRecord(input.review);
  const source = normalizeRecord(input.source);
  const lifecycle = createBrainStrategyLifecycle(input.lifecycle);
  const guardrails = normalizeRecord(input.guardrails);
  const persistence = normalizeRecord(input.persistence);

  return {
    ...empty,
    version: BRAIN_STRATEGY_VERSION,
    status: normalizeStatus(input.status),
    strategyId: String(input.strategyId || '').trim(),
    generatedForDayKey: String(input.generatedForDayKey || '').trim(),
    horizonDays: normalizeWholeNumber(input.horizonDays, 0, 30),
    primaryObjective: String(input.primaryObjective || '').trim(),
    supportingObjectives: uniqueStrings(input.supportingObjectives).slice(0, MAX_SUPPORTING_OBJECTIVES),
    actions,
    successCriteria,
    review: {
      trigger: normalizeReviewTrigger(review.trigger),
      threshold: Number.isFinite(Number(review.threshold)) ? Number(review.threshold) : null,
      unit: String(review.unit || '').trim(),
      dayKey: String(review.dayKey || '').trim(),
      fallbackDayKey: String(review.fallbackDayKey || '').trim(),
      reasons: uniqueStrings(review.reasons),
    },
    confidence,
    confidenceScore: clampEvidenceScore(input.confidenceScore, 0),
    evidenceIds: uniqueStrings(input.evidenceIds),
    signalIds: uniqueStrings(input.signalIds),
    decisionIds: uniqueStrings(input.decisionIds),
    reasons: uniqueStrings(input.reasons),
    blockedReasons: uniqueStrings(input.blockedReasons),
    source: {
      recommendationType: String(source.recommendationType || '').trim(),
      targetId: String(source.targetId || '').trim(),
      targetFingerprint: String(source.targetFingerprint || '').trim(),
      programPhaseFingerprint: String(source.programPhaseFingerprint || '').trim(),
      evidenceFingerprint: String(source.evidenceFingerprint || '').trim(),
      materialEvidenceFingerprint: String(source.materialEvidenceFingerprint || '').trim(),
      targetSource: String(source.targetSource || '').trim(),
      goal: String(source.goal || '').trim(),
      programPhaseId: String(source.programPhaseId || '').trim(),
      programPhaseType: String(source.programPhaseType || '').trim(),
      memoryPatternTypes: uniqueStrings(source.memoryPatternTypes),
    },
    lifecycle,
    guardrails: {
      respectsActiveTarget: guardrails.respectsActiveTarget !== false,
      manualTargetProtected: Boolean(guardrails.manualTargetProtected),
      canAutoApplyTargetChange: false,
      canTriggerTargetChangeAlone: false,
      memoryCanCreateStrategyAlone: false,
      observedTdeeCanCreateStrategyAlone: false,
    },
    persistence: {
      required: false,
      schemaChangeRequired: false,
      mode: String(persistence.mode || 'transient_lifecycle_recompute').trim() || 'transient_lifecycle_recompute',
      reasons: uniqueStrings(persistence.reasons || ['strategy_phase7b_not_persisted']),
    },
  };
}
