import {
  BRAIN_EVIDENCE_BASIS,
  BRAIN_SIGNAL_CATEGORIES,
  createBrainDataQuality,
  createBrainEvidence,
  createBrainSignal,
} from '../evidence/evidenceTypes.js';
import { normalizeBrainConfidence } from '../evidence/evidenceScoring.js';
import { buildMemoryPatternState } from './memoryPatterns.js';
import { buildBrainMemoryGuidance } from './memoryGuidance.js';
import { reconcileBrainMemoryState } from './memoryReconciliation.js';
import {
  PERSISTED_BRAIN_MEMORY_SCHEMA_VERSION,
  PERSISTED_BRAIN_MEMORY_VERSION,
  buildPersistedBrainMemorySnapshot,
} from './durableMemoryContract.js';
import {
  BRAIN_MEMORY_CLASSIFICATIONS,
  BRAIN_MEMORY_STATUSES,
  BRAIN_MEMORY_VERSION,
} from './memoryTypes.js';

function buildEmptyMemoryResult() {
  return {
    version: BRAIN_MEMORY_VERSION,
    status: 'insufficient',
    patterns: [],
    strengths: [],
    risks: [],
    confidence: 'none',
    confidenceScore: 0,
    evidenceWindow: {
      startDate: '',
      endDate: '',
      label: '',
      days: 0,
    },
    dataQuality: {
      label: 'none',
      score: 0,
      coverage: 0,
      totalDays: 0,
      loggedDays: 0,
      distinctWeeks: 0,
      targetChangeCount: 0,
      phaseChangeCount: 0,
      canJudgeFoodPatterns: false,
      canJudgeLoggingPattern: false,
      reasons: [],
    },
    evidenceIds: [],
    signalIds: [],
    evidence: {
      signals: [],
      evidence: [],
      signalIds: [],
      evidenceIds: [],
      dataQuality: null,
    },
    recomputable: true,
    persistenceRecommendation: 'persisted_checkpoint_unavailable',
    durability: {
      version: PERSISTED_BRAIN_MEMORY_VERSION,
      schemaVersion: PERSISTED_BRAIN_MEMORY_SCHEMA_VERSION,
      status: 'computed_only',
      reason: 'persisted_memory_missing',
      persistedMemoryUsed: false,
      persistedSourceFingerprint: '',
      persistedPatternTypes: [],
      carriedPatternTypes: [],
      computedPatternTypes: [],
      sourceFingerprint: '',
      shouldPersist: false,
      persistenceReason: 'persisted_memory_current_window_not_eligible',
      canTriggerTargetChangeAlone: false,
    },
    guidance: buildBrainMemoryGuidance(),
    canInformFutureGuidance: false,
    canInfluenceGuidance: false,
    canTriggerTargetChangeAlone: false,
    persistence: {
      required: false,
      schemaChangeRequired: false,
      recommended: true,
      reasons: ['memory_persisted_checkpoint_supported'],
    },
  };
}

function buildMemoryEvidence(items = [], memoryState = {}) {
  const dataQuality = createBrainDataQuality({
    label: memoryState?.dataQuality?.label || 'none',
    score: memoryState?.dataQuality?.score || 0,
    coverage: memoryState?.dataQuality?.coverage ?? null,
    sampleSize: memoryState?.dataQuality?.loggedDays ?? null,
    window: memoryState?.evidenceWindow || null,
    reasons: memoryState?.dataQuality?.reasons || [],
  });
  const signals = [];
  const evidence = [];

  items.forEach((item) => {
    const signal = createBrainSignal({
      id: `signal.memory.${item.type}`,
      category: BRAIN_SIGNAL_CATEGORIES.memory,
      source: 'brain_memory',
      basis: item.type === 'recurring_logging_gap'
        ? BRAIN_EVIDENCE_BASIS.missingData
        : BRAIN_EVIDENCE_BASIS.execution,
      window: item.evidenceWindow,
      value: {
        status: item.status,
        occurrences: item.occurrences,
        eligibleOccurrences: item.eligibleOccurrences,
        occurrenceRate: item.occurrenceRate,
        direction: item.direction,
      },
      severity: item.classification === BRAIN_MEMORY_CLASSIFICATIONS.risk
        ? 'warning'
        : item.classification === BRAIN_MEMORY_CLASSIFICATIONS.strength
          ? 'positive'
          : 'info',
      confidence: item.confidence,
      dataQuality,
      evidence: item.payload,
      blocked: item.status !== BRAIN_MEMORY_STATUSES.active,
      blockReason: item.status === BRAIN_MEMORY_STATUSES.active
        ? ''
        : `memory_${item.status}`,
    });
    const evidenceRecord = createBrainEvidence({
      id: `evidence.memory.${item.type}`,
      type: 'computed_brain_memory',
      source: 'brain_memory',
      subject: item.type,
      basis: item.type === 'recurring_logging_gap'
        ? BRAIN_EVIDENCE_BASIS.missingData
        : BRAIN_EVIDENCE_BASIS.execution,
      window: item.evidenceWindow,
      signalIds: signal ? [signal.id] : [],
      confidence: item.confidence,
      dataQuality,
      summary: `${item.type} memory is ${item.status}.`,
      reasons: item.reasons,
      payload: {
        classification: item.classification,
        status: item.status,
        direction: item.direction,
        occurrences: item.occurrences,
        eligibleOccurrences: item.eligibleOccurrences,
        occurrenceRate: item.occurrenceRate,
        distinctWeeks: item.distinctWeeks,
        supportingDayKeys: item.supportingDayKeys,
        contradictingDayKeys: item.contradictingDayKeys,
        canInformFutureGuidance: item.canInformFutureGuidance,
        canInfluenceGuidance: item.canInfluenceGuidance,
        canTriggerTargetChangeAlone: false,
      },
    });

    if (signal) signals.push(signal);
    if (evidenceRecord) evidence.push(evidenceRecord);
  });

  return {
    signals,
    evidence,
    signalIds: signals.map((signal) => signal.id),
    evidenceIds: evidence.map((record) => record.id),
    dataQuality,
  };
}

export function buildEngineBrainMemoryState(input = {}) {
  const base = buildEmptyMemoryResult();
  const computedMemoryState = buildMemoryPatternState(input);
  const memoryState = reconcileBrainMemoryState({
    computedState: computedMemoryState,
    persistedMemory: input.persistedMemory || null,
    todayKey: input.todayKey || computedMemoryState?.evidenceWindow?.endDate || '',
  });
  const patterns = memoryState.items || [];
  const evidence = buildMemoryEvidence(patterns, memoryState);
  const activePatterns = patterns.filter((item) => item.status === BRAIN_MEMORY_STATUSES.active);
  const strengths = activePatterns.filter((item) => item.classification === BRAIN_MEMORY_CLASSIFICATIONS.strength);
  const risks = activePatterns.filter((item) => item.classification === BRAIN_MEMORY_CLASSIFICATIONS.risk);
  const scoredItems = patterns.filter((item) => item.status !== BRAIN_MEMORY_STATUSES.insufficient);
  const confidenceScore = scoredItems.length
    ? Math.round(scoredItems.reduce((sum, item) => sum + Number(item.confidenceScore || 0), 0) / scoredItems.length)
    : 0;
  const status = memoryState?.dataQuality?.canJudgeLoggingPattern
    || patterns.some((item) => item.status !== BRAIN_MEMORY_STATUSES.insufficient)
    ? 'available'
    : 'insufficient';

  const result = {
    ...base,
    status,
    patterns,
    strengths,
    risks,
    confidence: normalizeBrainConfidence(confidenceScore, 'none'),
    confidenceScore,
    evidenceWindow: memoryState.evidenceWindow,
    dataQuality: memoryState.dataQuality,
    evidenceIds: evidence.evidenceIds,
    signalIds: evidence.signalIds,
    evidence,
    durability: {
      ...base.durability,
      ...(memoryState.durability || {}),
    },
    canInformFutureGuidance: activePatterns.some((item) => item.canInformFutureGuidance),
  };
  const guidance = buildBrainMemoryGuidance(result);
  const resultWithGuidance = {
    ...result,
    guidance,
    canInfluenceGuidance: guidance.canInfluenceGuidance,
  };
  const persistenceSnapshot = buildPersistedBrainMemorySnapshot(
    resultWithGuidance,
    input.persistedMemory || null,
    { todayKey: input.todayKey || memoryState?.evidenceWindow?.endDate || '' }
  );

  return {
    ...resultWithGuidance,
    persistenceRecommendation: persistenceSnapshot?.shouldPersist
      ? 'persist_derived_checkpoint'
      : input.persistedMemory
        ? 'retain_existing_checkpoint'
        : 'wait_for_eligible_memory_window',
    durability: {
      ...resultWithGuidance.durability,
      sourceFingerprint: persistenceSnapshot?.sourceFingerprint || '',
      shouldPersist: Boolean(persistenceSnapshot?.shouldPersist),
      persistenceReason: persistenceSnapshot?.persistenceReason || 'persisted_memory_current_window_not_eligible',
    },
  };
}

export { buildEmptyMemoryResult };
