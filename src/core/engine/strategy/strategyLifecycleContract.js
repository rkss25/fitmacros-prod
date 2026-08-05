import { normalizeEvidenceList } from '../evidence/evidenceScoring.js';
import {
  BRAIN_STRATEGY_EVIDENCE_TRENDS,
  BRAIN_STRATEGY_LIFECYCLE_EVENTS,
  BRAIN_STRATEGY_LIFECYCLE_VERSION,
  BRAIN_STRATEGY_MINIMUM_HOLD_DAYS,
} from './strategyLifecycleTypes.js';

function uniqueStrings(values = []) {
  return Array.from(new Set(
    normalizeEvidenceList(values)
      .map(String)
      .map((value) => value.trim())
      .filter(Boolean)
  ));
}

function normalizeRecord(value, fallback = {}) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : fallback;
}

function normalizeWholeNumber(value, fallback = 0, max = Number.MAX_SAFE_INTEGER) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  return Math.min(Math.max(Math.round(numeric), 0), max);
}

function normalizeEvent(value = '') {
  const normalized = String(value || '').trim();
  return Object.values(BRAIN_STRATEGY_LIFECYCLE_EVENTS).includes(normalized)
    ? normalized
    : BRAIN_STRATEGY_LIFECYCLE_EVENTS.inactive;
}

function normalizeEvidenceTrend(value = '') {
  const normalized = String(value || '').trim();
  return Object.values(BRAIN_STRATEGY_EVIDENCE_TRENDS).includes(normalized)
    ? normalized
    : BRAIN_STRATEGY_EVIDENCE_TRENDS.none;
}

export function buildEmptyBrainStrategyLifecycle() {
  return {
    version: BRAIN_STRATEGY_LIFECYCLE_VERSION,
    event: BRAIN_STRATEGY_LIFECYCLE_EVENTS.inactive,
    startedOnDayKey: '',
    lastEvaluatedDayKey: '',
    reviewAnchorDayKey: '',
    reviewDayKey: '',
    ageDays: 0,
    daysRemaining: 0,
    continuationCount: 0,
    weakEvidenceDays: 0,
    terminalOnDayKey: '',
    reeligibleOnDayKey: '',
    terminalEvidenceFingerprint: '',
    terminalMaterialEvidenceFingerprint: '',
    previousStrategyId: '',
    candidateStrategyId: '',
    replacedStrategyId: '',
    invalidatedStrategyId: '',
    evidenceTrend: BRAIN_STRATEGY_EVIDENCE_TRENDS.none,
    previousConfidenceScore: 0,
    currentConfidenceScore: 0,
    completion: {
      isComplete: false,
      completedOnDayKey: '',
      satisfiedCriterionIds: [],
      pendingCriterionIds: [],
      reasons: [],
    },
    hysteresis: {
      minimumHoldDays: BRAIN_STRATEGY_MINIMUM_HOLD_DAYS,
      protectedUntilDayKey: '',
      replacementAllowed: false,
      reasons: [],
    },
    invalidationReasons: [],
    reasons: [],
  };
}

export function createBrainStrategyLifecycle(input = {}) {
  const empty = buildEmptyBrainStrategyLifecycle();
  const completion = normalizeRecord(input.completion);
  const hysteresis = normalizeRecord(input.hysteresis);

  return {
    ...empty,
    version: BRAIN_STRATEGY_LIFECYCLE_VERSION,
    event: normalizeEvent(input.event),
    startedOnDayKey: String(input.startedOnDayKey || '').trim(),
    lastEvaluatedDayKey: String(input.lastEvaluatedDayKey || '').trim(),
    reviewAnchorDayKey: String(input.reviewAnchorDayKey || '').trim(),
    reviewDayKey: String(input.reviewDayKey || '').trim(),
    ageDays: normalizeWholeNumber(input.ageDays, 0, 3650),
    daysRemaining: normalizeWholeNumber(input.daysRemaining, 0, 3650),
    continuationCount: normalizeWholeNumber(input.continuationCount, 0, 3650),
    weakEvidenceDays: normalizeWholeNumber(input.weakEvidenceDays, 0, 3650),
    terminalOnDayKey: String(input.terminalOnDayKey || '').trim(),
    reeligibleOnDayKey: String(input.reeligibleOnDayKey || '').trim(),
    terminalEvidenceFingerprint: String(input.terminalEvidenceFingerprint || '').trim(),
    terminalMaterialEvidenceFingerprint: String(
      input.terminalMaterialEvidenceFingerprint || ''
    ).trim(),
    previousStrategyId: String(input.previousStrategyId || '').trim(),
    candidateStrategyId: String(input.candidateStrategyId || '').trim(),
    replacedStrategyId: String(input.replacedStrategyId || '').trim(),
    invalidatedStrategyId: String(input.invalidatedStrategyId || '').trim(),
    evidenceTrend: normalizeEvidenceTrend(input.evidenceTrend),
    previousConfidenceScore: normalizeWholeNumber(input.previousConfidenceScore, 0, 100),
    currentConfidenceScore: normalizeWholeNumber(input.currentConfidenceScore, 0, 100),
    completion: {
      isComplete: Boolean(completion.isComplete),
      completedOnDayKey: String(completion.completedOnDayKey || '').trim(),
      satisfiedCriterionIds: uniqueStrings(completion.satisfiedCriterionIds),
      pendingCriterionIds: uniqueStrings(completion.pendingCriterionIds),
      reasons: uniqueStrings(completion.reasons),
    },
    hysteresis: {
      minimumHoldDays: normalizeWholeNumber(
        hysteresis.minimumHoldDays,
        BRAIN_STRATEGY_MINIMUM_HOLD_DAYS,
        30
      ),
      protectedUntilDayKey: String(hysteresis.protectedUntilDayKey || '').trim(),
      replacementAllowed: Boolean(hysteresis.replacementAllowed),
      reasons: uniqueStrings(hysteresis.reasons),
    },
    invalidationReasons: uniqueStrings(input.invalidationReasons),
    reasons: uniqueStrings(input.reasons),
  };
}
