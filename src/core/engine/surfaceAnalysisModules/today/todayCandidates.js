import { selectRecommendationCandidates, unwrapSelectedCandidatePayloads } from '../../recommendations/recommendationCandidates.js';

export function toTodayCandidate(line = {}) {
  return {
    id: line.id,
    dedupeKey: line.category || line.id,
    category: line.category || 'today',
    severity: line.tone === 'warning' ? 'warning' : line.tone === 'positive' ? 'good' : 'info',
    priorityScore: Number(line.priority || 0),
    confidence: line.confidence || 'medium',
    evidence: line.evidence || {},
    evidenceIds: line.evidenceIds || line.evidence?.memoryEvidenceIds || [],
    signalIds: line.signalIds || line.evidence?.memorySignalIds || [],
    brainEvidence: line.brainEvidence || [],
    brainSignals: line.brainSignals || [],
    confidenceSource: line.memoryInfluenced ? 'computed_brain_memory' : '',
    tone: line.tone || 'info',
    screenEligibility: ['today'],
    wordingKey: line.wordingKey || line.id,
    source: 'today-surface',
    payload: line,
  };
}


export function selectTodayLines(lines = [], { state = 'open' } = {}) {
  const limit = state === 'closed' ? 4 : state === 'nearly_closed' ? 3 : 4;
  const selectedCandidates = selectRecommendationCandidates(
    lines.filter((line) => line?.description).map(toTodayCandidate),
    { screen: 'today', maxItems: limit }
  );

  return unwrapSelectedCandidatePayloads(selectedCandidates);
}

