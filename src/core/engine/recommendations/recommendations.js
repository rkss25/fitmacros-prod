import { buildAdaptiveRecommendationEvidence } from '../evidence/evidenceBuilders.js';
import { buildDecisionLedgerFromCandidates } from '../evidence/decisionLedger.js';
import { createRecommendationCandidate, selectRecommendationCandidates } from './recommendationCandidates.js';
import { getRecommendationMemorySupport } from '../memory/memoryGuidance.js';

function getAdaptiveRecommendationCandidate(adaptive = null, memory = null) {
  const recommendation = adaptive?.recommendation || null;
  if (!recommendation?.type) return null;

  const type = recommendation.type;
  const isLowerCalories = type === 'consider_lowering_calories';
  const isRaiseCalories = type === 'consider_raising_calories';
  const isLoggingFirst = type === 'improve_logging_first';
  const isKeepCurrent = type === 'keep_current_target';
  const isRevisedTarget = type === 'consider_revised_recommendation' || type === 'fix_target_first';
  const evidencePackage = buildAdaptiveRecommendationEvidence({ adaptive, recommendation });
  const memorySupport = getRecommendationMemorySupport({ memory, recommendationType: type });
  const brainEvidence = [...evidencePackage.evidence, ...(memorySupport.memoryEvidence || [])];
  const brainSignals = [...evidencePackage.signals, ...(memorySupport.memorySignals || [])];
  const evidenceIds = Array.from(new Set(brainEvidence.map((entry) => entry.id).filter(Boolean)));
  const signalIds = Array.from(new Set(brainSignals.map((signal) => signal.id).filter(Boolean)));
  const decision = evidencePackage.decision
    ? {
        ...evidencePackage.decision,
        evidenceIds: Array.from(new Set([
          ...(evidencePackage.decision.evidenceIds || []),
          ...evidenceIds,
        ])),
        payload: {
          ...(evidencePackage.decision.payload || {}),
          memorySupportTypes: memorySupport.memoryPatternTypes || [],
          memoryCanTriggerTargetChangeAlone: false,
        },
      }
    : null;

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
      signals: brainSignals,
      brainEvidence,
      memoryPatternTypes: memorySupport.memoryPatternTypes || [],
      memorySupported: memorySupport.supported,
      dataQuality: evidencePackage.dataQuality,
      decision,
    },
    evidenceIds,
    signalIds,
    brainSignals,
    brainEvidence,
    dataQuality: evidencePackage.dataQuality,
    decision,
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

export function computeRecommendations({ adaptive = null, memory = null } = {}) {
  const adaptiveCandidate = getAdaptiveRecommendationCandidate(adaptive, memory);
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
