import {
  clampEvidenceScore,
  normalizeBrainConfidence,
  normalizeBrainDataQualityLabel,
  normalizeBrainSeverity,
  normalizeEvidenceList,
  toFiniteEvidenceNumber,
} from './evidenceScoring.js';

export const BRAIN_EVIDENCE_VERSION = 'brain_evidence_v1';

export const BRAIN_SIGNAL_CATEGORIES = Object.freeze({
  target: 'target',
  behavior: 'behavior',
  progress: 'progress',
  metabolism: 'metabolism',
  memory: 'memory',
  programPhase: 'program_phase',
  recommendation: 'recommendation',
  dataQuality: 'data_quality',
});

export const BRAIN_EVIDENCE_BASIS = Object.freeze({
  plan: 'plan',
  execution: 'execution',
  outcome: 'outcome',
  missingData: 'missing_data',
  mixed: 'mixed',
});

function normalizeWindow(window = null) {
  if (!window || typeof window !== 'object' || Array.isArray(window)) {
    return null;
  }

  return {
    startDate: String(window.startDate || '').trim(),
    endDate: String(window.endDate || '').trim(),
    label: String(window.label || '').trim(),
    days: toFiniteEvidenceNumber(window.days, null),
  };
}

export function createBrainDataQuality(input = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return {
      label: 'none',
      score: 0,
      coverage: null,
      sampleSize: null,
      window: null,
      reasons: [],
    };
  }

  const score = clampEvidenceScore(input.score ?? input.coverage ?? 0, 0);
  return {
    label: normalizeBrainDataQualityLabel(input.label, score),
    score,
    coverage: toFiniteEvidenceNumber(input.coverage, null),
    sampleSize: toFiniteEvidenceNumber(input.sampleSize, null),
    window: normalizeWindow(input.window),
    reasons: normalizeEvidenceList(input.reasons),
  };
}

export function createBrainSignal(input = {}) {
  const id = String(input.id || '').trim();
  if (!id) return null;

  const confidence = normalizeBrainConfidence(input.confidence, 'moderate');
  const dataQuality = createBrainDataQuality(input.dataQuality || {});

  return {
    id,
    category: String(input.category || 'general').trim() || 'general',
    source: String(input.source || 'core_engine').trim() || 'core_engine',
    basis: String(input.basis || BRAIN_EVIDENCE_BASIS.mixed).trim() || BRAIN_EVIDENCE_BASIS.mixed,
    window: normalizeWindow(input.window),
    value: input.value ?? null,
    severity: normalizeBrainSeverity(input.severity, 'info'),
    confidence,
    dataQuality,
    evidence: input.evidence ?? null,
    blocked: Boolean(input.blocked),
    blockReason: input.blockReason ? String(input.blockReason) : '',
  };
}

export function createBrainEvidence(input = {}) {
  const id = String(input.id || '').trim();
  if (!id) return null;

  return {
    id,
    type: String(input.type || 'analysis').trim() || 'analysis',
    source: String(input.source || 'core_engine').trim() || 'core_engine',
    subject: String(input.subject || '').trim(),
    basis: String(input.basis || BRAIN_EVIDENCE_BASIS.mixed).trim() || BRAIN_EVIDENCE_BASIS.mixed,
    window: normalizeWindow(input.window),
    signalIds: normalizeEvidenceList(input.signalIds),
    confidence: normalizeBrainConfidence(input.confidence, 'moderate'),
    dataQuality: createBrainDataQuality(input.dataQuality || {}),
    summary: String(input.summary || '').trim(),
    reasons: normalizeEvidenceList(input.reasons),
    payload: input.payload ?? null,
  };
}

export function createBrainDecision(input = {}) {
  const id = String(input.id || '').trim();
  if (!id) return null;

  return {
    id,
    type: String(input.type || 'recommendation').trim() || 'recommendation',
    recommendationType: String(input.recommendationType || '').trim(),
    selectedAction: String(input.selectedAction || input.recommendationType || '').trim(),
    rejectedAlternatives: normalizeEvidenceList(input.rejectedAlternatives),
    evidenceIds: normalizeEvidenceList(input.evidenceIds),
    confidence: normalizeBrainConfidence(input.confidence, 'moderate'),
    confidenceSource: String(input.confidenceSource || '').trim(),
    explanationKey: String(input.explanationKey || input.recommendationType || id).trim() || id,
    payload: input.payload ?? null,
  };
}
