import { BRAIN_EVIDENCE_VERSION } from './evidenceTypes.js';

function uniqueById(items = []) {
  const byId = new Map();
  items.filter(Boolean).forEach((item) => {
    if (!item?.id) return;
    if (!byId.has(item.id)) {
      byId.set(item.id, item);
    }
  });
  return Array.from(byId.values());
}

function collectCandidateArray(candidate, directKey, legacyKey) {
  if (!candidate) return [];
  if (Array.isArray(candidate[directKey])) return candidate[directKey];
  if (Array.isArray(candidate?.evidence?.[legacyKey])) return candidate.evidence[legacyKey];
  return [];
}

export function createBrainDecisionLedger({ signals = [], evidence = [], decisions = [], rejectedDecisions = [] } = {}) {
  const normalizedSignals = uniqueById(signals);
  const normalizedEvidence = uniqueById(evidence);
  const normalizedDecisions = uniqueById(decisions);
  const normalizedRejected = uniqueById(rejectedDecisions);

  return {
    version: BRAIN_EVIDENCE_VERSION,
    signalIds: normalizedSignals.map((signal) => signal.id),
    evidenceIds: normalizedEvidence.map((entry) => entry.id),
    decisionIds: normalizedDecisions.map((decision) => decision.id),
    signals: normalizedSignals,
    evidence: normalizedEvidence,
    decisions: normalizedDecisions,
    rejectedDecisions: normalizedRejected,
  };
}

export function buildDecisionLedgerFromCandidates(candidates = [], { selectedCandidates = [] } = {}) {
  const allCandidates = Array.isArray(candidates) ? candidates.filter(Boolean) : [];
  const selectedIds = new Set((selectedCandidates || []).map((candidate) => candidate?.id).filter(Boolean));
  const selected = allCandidates.filter((candidate) => selectedIds.has(candidate.id));
  const rejected = allCandidates.filter((candidate) => !selectedIds.has(candidate.id));

  return createBrainDecisionLedger({
    signals: allCandidates.flatMap((candidate) => collectCandidateArray(candidate, 'brainSignals', 'signals')),
    evidence: allCandidates.flatMap((candidate) => collectCandidateArray(candidate, 'brainEvidence', 'brainEvidence')),
    decisions: selected.map((candidate) => candidate.decision).filter(Boolean),
    rejectedDecisions: rejected.map((candidate) => candidate.decision).filter(Boolean),
  });
}

export function appendBrainDecision(ledger = null, decision = null, { evidence = [], signals = [] } = {}) {
  const current = ledger || createBrainDecisionLedger();
  return createBrainDecisionLedger({
    signals: [...(current.signals || []), ...signals],
    evidence: [...(current.evidence || []), ...evidence],
    decisions: [...(current.decisions || []), decision].filter(Boolean),
    rejectedDecisions: current.rejectedDecisions || [],
  });
}
