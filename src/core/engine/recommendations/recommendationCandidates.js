import { createBrainDataQuality, createBrainDecision } from '../evidence/evidenceTypes.js';
import { normalizeEvidenceList } from '../evidence/evidenceScoring.js';

const SEVERITY_RANK = Object.freeze({
  critical: 5,
  warning: 4,
  caution: 3,
  info: 2,
  good: 1,
  positive: 1,
  neutral: 0,
});

const CONFIDENCE_RANK = Object.freeze({
  high: 4,
  medium: 3,
  low: 2,
  very_low: 1,
  none: 0,
});

const TONE_TO_SEVERITY = Object.freeze({
  warning: 'warning',
  caution: 'caution',
  info: 'info',
  positive: 'good',
  good: 'good',
  critical: 'critical',
});

function toFiniteNumber(value, fallback = 0) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
}

function normalizeList(value) {
  if (Array.isArray(value)) {
    return value.filter(Boolean);
  }
  if (value) {
    return [value];
  }
  return [];
}

function normalizeConfidence(confidence) {
  if (typeof confidence === 'number') {
    if (confidence >= 0.75) return 'high';
    if (confidence >= 0.45) return 'medium';
    if (confidence > 0) return 'low';
    return 'none';
  }

  const label = String(confidence || '').trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(CONFIDENCE_RANK, label) ? label : 'medium';
}

function normalizeSeverity({ severity = '', tone = '' } = {}) {
  const explicit = String(severity || '').trim().toLowerCase();
  if (Object.prototype.hasOwnProperty.call(SEVERITY_RANK, explicit)) {
    return explicit;
  }

  const fromTone = TONE_TO_SEVERITY[String(tone || '').trim().toLowerCase()];
  return fromTone || 'info';
}

function normalizeCandidateDecision(input = {}) {
  if (!input.decision) return null;
  const normalized = createBrainDecision(input.decision);
  return normalized || input.decision;
}

export function createRecommendationCandidate(input = {}) {
  const id = String(input.id || '').trim();
  if (!id) return null;

  const tone = String(input.tone || '').trim() || 'info';
  const category = String(input.category || input.dedupeKey || 'general').trim() || 'general';
  const dedupeKey = String(input.dedupeKey || category || id).trim() || id;
  const priorityScore = toFiniteNumber(input.priorityScore ?? input.score ?? input.priority, 0);
  const confidence = normalizeConfidence(input.confidence);
  const severity = normalizeSeverity({ severity: input.severity, tone });
  const screenEligibility = normalizeList(input.screenEligibility || input.screens || 'global');
  const conflictsWith = normalizeList(input.conflictsWith);
  const brainEvidence = normalizeEvidenceList(input.brainEvidence || input.evidence?.brainEvidence);
  const brainSignals = normalizeEvidenceList(input.brainSignals || input.evidence?.signals);
  const evidenceIds = normalizeEvidenceList(input.evidenceIds || input.evidence?.evidenceIds || brainEvidence.map((entry) => entry.id));
  const signalIds = normalizeEvidenceList(input.signalIds || input.evidence?.signalIds || brainSignals.map((signal) => signal.id));
  const decision = normalizeCandidateDecision(input);
  const dataQuality = input.dataQuality ? createBrainDataQuality(input.dataQuality) : input.evidence?.dataQuality || null;

  return {
    id,
    dedupeKey,
    category,
    severity,
    priorityScore,
    confidence,
    evidence: input.evidence || {},
    evidenceIds,
    signalIds,
    brainEvidence,
    brainSignals,
    dataQuality,
    decision,
    decisionId: decision?.id || input.decisionId || '',
    confidenceSource: String(input.confidenceSource || decision?.confidenceSource || '').trim(),
    tone,
    screenEligibility,
    conflictsWith,
    wordingKey: String(input.wordingKey || id).trim() || id,
    source: input.source || '',
    payload: input.payload ?? null,
  };
}

function compareCandidates(left, right) {
  const priorityDelta = toFiniteNumber(right?.priorityScore) - toFiniteNumber(left?.priorityScore);
  if (priorityDelta !== 0) return priorityDelta;

  const severityDelta = toFiniteNumber(SEVERITY_RANK[right?.severity]) - toFiniteNumber(SEVERITY_RANK[left?.severity]);
  if (severityDelta !== 0) return severityDelta;

  const confidenceDelta = toFiniteNumber(CONFIDENCE_RANK[right?.confidence]) - toFiniteNumber(CONFIDENCE_RANK[left?.confidence]);
  if (confidenceDelta !== 0) return confidenceDelta;

  return String(left?.id || '').localeCompare(String(right?.id || ''));
}

function isEligibleForScreen(candidate, screen) {
  if (!screen) return true;
  const eligibility = candidate?.screenEligibility || [];
  return eligibility.includes('global') || eligibility.includes(screen);
}

function conflicts(candidate, selectedCandidate) {
  if (!candidate || !selectedCandidate) return false;
  return candidate.conflictsWith?.includes(selectedCandidate.id)
    || selectedCandidate.conflictsWith?.includes(candidate.id)
    || candidate.conflictsWith?.includes(selectedCandidate.category)
    || selectedCandidate.conflictsWith?.includes(candidate.category)
    || candidate.conflictsWith?.includes(selectedCandidate.dedupeKey)
    || selectedCandidate.conflictsWith?.includes(candidate.dedupeKey);
}

export function selectRecommendationCandidates(candidates = [], options = {}) {
  const {
    screen = '',
    maxItems = Infinity,
    minPriorityScore = -Infinity,
  } = options;

  const normalized = candidates
    .map((candidate) => createRecommendationCandidate(candidate))
    .filter(Boolean)
    .filter((candidate) => candidate.priorityScore >= minPriorityScore)
    .filter((candidate) => isEligibleForScreen(candidate, screen))
    .sort(compareCandidates);

  const byDedupeKey = new Map();
  normalized.forEach((candidate) => {
    const existing = byDedupeKey.get(candidate.dedupeKey);
    if (!existing || compareCandidates(candidate, existing) < 0) {
      byDedupeKey.set(candidate.dedupeKey, candidate);
    }
  });

  const deduped = Array.from(byDedupeKey.values()).sort(compareCandidates);
  const selected = [];

  deduped.forEach((candidate) => {
    if (selected.length >= maxItems) return;
    if (selected.some((selectedCandidate) => conflicts(candidate, selectedCandidate))) return;
    selected.push(candidate);
  });

  return selected;
}

export function unwrapSelectedCandidatePayloads(candidates = []) {
  return candidates.map((candidate) => candidate.payload ?? candidate);
}
