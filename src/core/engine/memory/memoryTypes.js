import {
  clampEvidenceScore,
  normalizeBrainConfidence,
  normalizeEvidenceList,
} from '../evidence/evidenceScoring.js';

export const BRAIN_MEMORY_VERSION = 'brain_memory_v1';

export const BRAIN_MEMORY_TYPES = Object.freeze({
  recurringWeekendDrift: 'recurring_weekend_drift',
  recurringCalorieOvershoot: 'recurring_calorie_overshoot',
  recurringProteinMiss: 'recurring_protein_miss',
  recurringFatCrowding: 'recurring_fat_crowding',
  recurringLoggingGap: 'recurring_logging_gap',
  stableTargetExecution: 'stable_target_execution',
  consistentProteinExecution: 'consistent_protein_execution',
  observedTdeePattern: 'observed_tdee_pattern',
  programPhaseResponse: 'program_phase_response',
});

export const BRAIN_MEMORY_CLASSIFICATIONS = Object.freeze({
  risk: 'risk',
  strength: 'strength',
  context: 'context',
});

export const BRAIN_MEMORY_STATUSES = Object.freeze({
  active: 'active',
  emerging: 'emerging',
  resolved: 'resolved',
  insufficient: 'insufficient',
});

function normalizeWindow(window = null) {
  if (!window || typeof window !== 'object' || Array.isArray(window)) {
    return {
      startDate: '',
      endDate: '',
      label: '',
      days: 0,
    };
  }

  return {
    startDate: String(window.startDate || '').trim(),
    endDate: String(window.endDate || '').trim(),
    label: String(window.label || '').trim(),
    days: Math.max(Math.round(Number(window.days || 0)), 0),
  };
}

export function createBrainMemoryItem(input = {}) {
  const type = String(input.type || '').trim();
  if (!type) return null;

  const confidenceScore = clampEvidenceScore(input.confidenceScore, 0);
  const confidence = normalizeBrainConfidence(input.confidence ?? confidenceScore, 'none');
  const classification = Object.values(BRAIN_MEMORY_CLASSIFICATIONS).includes(input.classification)
    ? input.classification
    : BRAIN_MEMORY_CLASSIFICATIONS.context;
  const status = Object.values(BRAIN_MEMORY_STATUSES).includes(input.status)
    ? input.status
    : BRAIN_MEMORY_STATUSES.insufficient;

  return {
    id: String(input.id || `memory.${type}`).trim(),
    type,
    classification,
    status,
    direction: String(input.direction || 'stable').trim() || 'stable',
    occurrences: Math.max(Math.round(Number(input.occurrences || 0)), 0),
    eligibleOccurrences: Math.max(Math.round(Number(input.eligibleOccurrences || 0)), 0),
    occurrenceRate: Math.min(Math.max(Number(input.occurrenceRate || 0), 0), 100),
    distinctWeeks: Math.max(Math.round(Number(input.distinctWeeks || 0)), 0),
    confidence,
    confidenceScore,
    evidenceWindow: normalizeWindow(input.evidenceWindow),
    evidenceIds: normalizeEvidenceList(input.evidenceIds),
    signalIds: normalizeEvidenceList(input.signalIds),
    supportingDayKeys: normalizeEvidenceList(input.supportingDayKeys),
    contradictingDayKeys: normalizeEvidenceList(input.contradictingDayKeys),
    reasons: normalizeEvidenceList(input.reasons),
    payload: input.payload ?? null,
    durability: input.durability && typeof input.durability === 'object' && !Array.isArray(input.durability)
      ? {
          source: String(input.durability.source || 'computed').trim() || 'computed',
          firstSupportedDayKey: String(input.durability.firstSupportedDayKey || '').trim(),
          lastSupportedDayKey: String(input.durability.lastSupportedDayKey || '').trim(),
          lastContradictedDayKey: String(input.durability.lastContradictedDayKey || '').trim(),
          supportingWindowCount: Math.max(Math.round(Number(input.durability.supportingWindowCount || 0)), 0),
          carriedAtDayKey: String(input.durability.carriedAtDayKey || '').trim(),
        }
      : {
          source: 'computed',
          firstSupportedDayKey: '',
          lastSupportedDayKey: '',
          lastContradictedDayKey: '',
          supportingWindowCount: 0,
          carriedAtDayKey: '',
        },
    canInformFutureGuidance: Boolean(input.canInformFutureGuidance),
    canInfluenceGuidance: Boolean(input.canInfluenceGuidance),
    canTriggerTargetChangeAlone: false,
  };
}
