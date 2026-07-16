import {
  BRAIN_EVIDENCE_BASIS,
  BRAIN_SIGNAL_CATEGORIES,
  createBrainDataQuality,
  createBrainEvidence,
  createBrainSignal,
} from '../evidence/evidenceTypes.js';

function normalizeConfidence(confidence = 'insufficient') {
  if (confidence === 'high') return 'high';
  if (confidence === 'moderate') return 'moderate';
  if (confidence === 'low') return 'low';
  return 'none';
}

function getBlockedReason(metabolism = {}) {
  if (metabolism.status === 'rejected') return 'observed_tdee_implausible';
  if (metabolism.status !== 'available') return 'observed_tdee_insufficient_data';
  if (!metabolism.canInformRecommendations) return 'observed_tdee_low_confidence';
  return '';
}

export function buildMetabolismEvidence(metabolism = {}) {
  const confidence = normalizeConfidence(metabolism.confidence);
  const dataQuality = createBrainDataQuality({
    label: metabolism.dataQuality?.label || 'none',
    score: metabolism.dataQuality?.score || 0,
    coverage: metabolism.dataQuality?.loggingCoverage ?? null,
    sampleSize: metabolism.dataQuality?.weightEntryCount ?? null,
    window: metabolism.evidenceWindow || null,
    reasons: metabolism.dataQuality?.reasons || metabolism.reasons || [],
  });
  const blockedReason = getBlockedReason(metabolism);
  const signal = createBrainSignal({
    id: 'signal.metabolism.observed_tdee',
    category: BRAIN_SIGNAL_CATEGORIES.metabolism,
    source: 'metabolism',
    basis: BRAIN_EVIDENCE_BASIS.mixed,
    window: metabolism.evidenceWindow || null,
    value: metabolism.observedTdeeEstimate ?? metabolism.status ?? 'insufficient',
    severity: metabolism.status === 'rejected'
      ? 'warning'
      : metabolism.canInformRecommendations
        ? 'info'
        : 'caution',
    confidence,
    dataQuality,
    evidence: {
      formulaTdee: metabolism.formulaTdee ?? null,
      observedTdeeEstimate: metabolism.observedTdeeEstimate ?? null,
      differenceFromFormulaKcal: metabolism.differenceFromFormulaKcal ?? null,
      differenceFromFormulaPercent: metabolism.differenceFromFormulaPercent ?? null,
      recommendedUse: metabolism.recommendedUse || 'formula_tdee_only',
      canOverrideFormulaTdee: false,
      canTriggerTargetChangeAlone: false,
    },
    blocked: Boolean(blockedReason),
    blockReason: blockedReason,
  });
  const evidence = createBrainEvidence({
    id: 'evidence.metabolism.observed_tdee',
    type: 'observed_tdee_estimate',
    source: 'metabolism',
    subject: 'observed_tdee',
    basis: BRAIN_EVIDENCE_BASIS.mixed,
    window: metabolism.evidenceWindow || null,
    signalIds: signal ? [signal.id] : [],
    confidence,
    dataQuality,
    summary: metabolism.status === 'available'
      ? 'Observed TDEE is available as confidence-scored supporting evidence.'
      : metabolism.status === 'rejected'
        ? 'Observed TDEE was rejected because the estimate was not plausible enough to use.'
        : 'Observed TDEE is not available because the evidence window is not reliable enough.',
    reasons: metabolism.reasons || [],
    payload: {
      status: metabolism.status || 'insufficient',
      formulaTdee: metabolism.formulaTdee ?? null,
      observedTdeeEstimate: metabolism.observedTdeeEstimate ?? null,
      confidence: metabolism.confidence || 'insufficient',
      confidenceScore: metabolism.confidenceScore || 0,
      recommendedUse: metabolism.recommendedUse || 'formula_tdee_only',
      canInformRecommendations: Boolean(metabolism.canInformRecommendations),
      canOverrideFormulaTdee: false,
      canTriggerTargetChangeAlone: false,
    },
  });

  return {
    signals: signal ? [signal] : [],
    evidence: evidence ? [evidence] : [],
    signalIds: signal ? [signal.id] : [],
    evidenceIds: evidence ? [evidence.id] : [],
    dataQuality,
  };
}
