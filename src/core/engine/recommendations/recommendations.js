import { buildAdaptiveRecommendationEvidence } from '../evidence/evidenceBuilders.js';
import { buildDecisionLedgerFromCandidates } from '../evidence/decisionLedger.js';
import { createRecommendationCandidate, selectRecommendationCandidates } from './recommendationCandidates.js';

function getAdaptiveRecommendationCandidate(adaptive = null) {
  const recommendation = adaptive?.recommendation || null;
  if (!recommendation?.type) return null;

  const type = recommendation.type;
  const isLowerCalories = type === 'consider_lowering_calories';
  const isRaiseCalories = type === 'consider_raising_calories';
  const isLoggingFirst = type === 'improve_logging_first';
  const isKeepCurrent = type === 'keep_current_target';
  const isRevisedTarget = type === 'consider_revised_recommendation' || type === 'fix_target_first';
  const evidencePackage = buildAdaptiveRecommendationEvidence({ adaptive, recommendation });
  const evidenceIds = evidencePackage.evidence.map((entry) => entry.id);
  const signalIds = evidencePackage.signals.map((signal) => signal.id);

  return createRecommendationCandidate({
    id: `adaptive.${type}`,
    dedupeKey: isLowerCalories || isRaiseCalories || isRevisedTarget
      ? 'calorie.target.adjustment'
      : isLoggingFirst
        ? 'logging.coverage'
        : isKeepCurrent
          ? 'target.keep.current'
          : `adaptive.${type}`,
    category: isLoggingFirst ? 'loggingCoverage' : 'calories',
    severity: isLowerCalories || isRaiseCalories || isRevisedTarget ? 'caution' : isLoggingFirst ? 'info' : 'good',
    priorityScore: isRevisedTarget ? 88 : isLowerCalories || isRaiseCalories ? 82 : isLoggingFirst ? 70 : 60,
    confidence: adaptive?.targetAnalysis?.confidence?.label || adaptive?.viability?.status || 'medium',
    evidence: {
      recommendationType: type,
      targetAnalysis: adaptive?.targetAnalysis || null,
      viability: adaptive?.viability || null,
      evidenceIds,
      signalIds,
      signals: evidencePackage.signals,
      brainEvidence: evidencePackage.evidence,
      dataQuality: evidencePackage.dataQuality,
      decision: evidencePackage.decision,
    },
    evidenceIds,
    signalIds,
    brainSignals: evidencePackage.signals,
    brainEvidence: evidencePackage.evidence,
    dataQuality: evidencePackage.dataQuality,
    decision: evidencePackage.decision,
    confidenceSource: evidencePackage.decision?.confidenceSource || '',
    tone: isLowerCalories || isRaiseCalories || isRevisedTarget ? 'warning' : isLoggingFirst ? 'info' : 'positive',
    screenEligibility: ['global', 'today', 'insights', 'projection'],
    conflictsWith: isLowerCalories
      ? ['calorie.target.raise']
      : isRaiseCalories
        ? ['calorie.target.lower']
        : [],
    wordingKey: `adaptive.${type}`,
    source: 'adaptive',
    payload: recommendation,
  });
}

export function computeRecommendations({ adaptive = null } = {}) {
  const adaptiveCandidate = getAdaptiveRecommendationCandidate(adaptive);
  const candidates = [adaptiveCandidate].filter(Boolean);
  const selectedCandidates = selectRecommendationCandidates(candidates, { maxItems: 3 });

  if (!selectedCandidates.length && !adaptive?.suggestedAdjustment) {
    return null;
  }

  const primary = selectedCandidates[0]?.payload || adaptive?.recommendation || null;
  const decisionLedger = buildDecisionLedgerFromCandidates(candidates, { selectedCandidates });

  return {
    primary,
    suggestedAdjustment: adaptive?.suggestedAdjustment || null,
    candidates,
    selectedCandidates,
    decisionLedger,
    evidence: {
      signalIds: decisionLedger.signalIds,
      evidenceIds: decisionLedger.evidenceIds,
      decisionIds: decisionLedger.decisionIds,
      signals: decisionLedger.signals,
      evidence: decisionLedger.evidence,
      decisions: decisionLedger.decisions,
    },
  };
}
