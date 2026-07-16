import {
  BRAIN_EVIDENCE_BASIS,
  BRAIN_SIGNAL_CATEGORIES,
  createBrainDataQuality,
  createBrainDecision,
  createBrainEvidence,
  createBrainSignal,
} from './evidenceTypes.js';
import { buildBrainDataQualityFromCoverage, normalizeEvidenceList } from './evidenceScoring.js';

function slugPart(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

export function buildBrainEvidenceId(...parts) {
  return parts
    .map(slugPart)
    .filter(Boolean)
    .join('.');
}

function getRecommendationSeverity(type) {
  if (['fix_target_first', 'consider_revised_recommendation'].includes(type)) return 'warning';
  if (['consider_raising_calories', 'consider_lowering_calories'].includes(type)) return 'caution';
  if (type === 'improve_logging_first') return 'info';
  if (type === 'keep_current_target') return 'good';
  return 'info';
}

function getRecommendationBasis(type) {
  if (type === 'improve_logging_first') return BRAIN_EVIDENCE_BASIS.missingData;
  if (type === 'fix_target_first' || type === 'consider_revised_recommendation') return BRAIN_EVIDENCE_BASIS.plan;
  if (['consider_raising_calories', 'consider_lowering_calories'].includes(type)) return BRAIN_EVIDENCE_BASIS.mixed;
  if (type === 'keep_current_target') return BRAIN_EVIDENCE_BASIS.mixed;
  return BRAIN_EVIDENCE_BASIS.mixed;
}

function getAdaptiveWindow(adaptive = {}) {
  const range = adaptive?.targetAnalysis?.programPhase?.range || adaptive?.targetAnalysis?.range || null;
  if (!range) return null;

  return {
    startDate: range.startDate || '',
    endDate: range.endDate || '',
    label: range.label || range.rangeLabel || '',
    days: range.totalDays || range.days || null,
  };
}

function buildAdaptiveDataQuality(adaptive = {}) {
  const targetAnalysis = adaptive?.targetAnalysis || null;
  const coverage = targetAnalysis?.loggingCoverageScore ?? null;
  const hasWeightTrend = targetAnalysis?.weightTrend ? Boolean(targetAnalysis.weightTrend.ready) : false;
  const confidenceReasons = normalizeEvidenceList(targetAnalysis?.confidence?.reasons);
  const viabilityReasons = normalizeEvidenceList(adaptive?.viability?.reasons);
  const quality = buildBrainDataQualityFromCoverage({
    coverage,
    hasWeightTrend,
    reasons: [...confidenceReasons, ...viabilityReasons],
  });

  return createBrainDataQuality({
    ...quality,
    sampleSize: adaptive?.targetAnalysis?.programPhase?.range?.loggedDays ?? null,
    reasons: quality.reasons,
  });
}

function createAdaptiveSignal({ adaptive, id, category, basis, value, severity = 'info', confidence = null, evidence = null, dataQuality = null, window = null, source = 'adaptive', blocked = false, blockReason = '' }) {
  const targetAnalysis = adaptive?.targetAnalysis || null;
  const resolvedDataQuality = dataQuality || buildAdaptiveDataQuality(adaptive);
  const confidenceLabel = confidence || targetAnalysis?.confidence?.label || adaptive?.recommendation?.confidence?.label || 'low';

  return createBrainSignal({
    id,
    category,
    source,
    basis,
    window: window || getAdaptiveWindow(adaptive),
    value,
    severity,
    confidence: confidenceLabel,
    dataQuality: resolvedDataQuality,
    evidence,
    blocked,
    blockReason,
  });
}

export function buildAdaptiveRecommendationEvidence({ adaptive = null, recommendation = null } = {}) {
  const safeAdaptive = adaptive || {};
  const safeRecommendation = recommendation || safeAdaptive.recommendation || {};
  const type = String(safeRecommendation?.type || '').trim();
  if (!type) {
    return {
      signals: [],
      evidence: [],
      decision: null,
      dataQuality: createBrainDataQuality(),
    };
  }

  const targetAnalysis = safeAdaptive?.targetAnalysis || null;
  const viability = safeAdaptive?.viability || null;
  const confidence = targetAnalysis?.confidence || safeRecommendation?.confidence || null;
  const dataQuality = buildAdaptiveDataQuality(safeAdaptive);
  const signalPrefix = buildBrainEvidenceId('signal', 'adaptive', type);
  const signals = [];

  signals.push(createAdaptiveSignal({
    adaptive: safeAdaptive,
    id: buildBrainEvidenceId(signalPrefix, 'recommendation'),
    category: BRAIN_SIGNAL_CATEGORIES.recommendation,
    basis: getRecommendationBasis(type),
    value: type,
    severity: getRecommendationSeverity(type),
    confidence: confidence?.label || 'low',
    evidence: {
      rationale: safeRecommendation?.rationale || '',
    },
  }));

  if (viability?.status) {
    signals.push(createAdaptiveSignal({
      adaptive: safeAdaptive,
      id: buildBrainEvidenceId(signalPrefix, 'viability'),
      category: BRAIN_SIGNAL_CATEGORIES.target,
      basis: BRAIN_EVIDENCE_BASIS.plan,
      value: viability.status,
      severity: viability.status === 'invalid' ? 'warning' : viability.status === 'questionable' ? 'caution' : 'good',
      confidence: confidence?.label || 'low',
      evidence: {
        reasons: normalizeEvidenceList(viability.reasons),
        canAnalyze: Boolean(viability.canAnalyze),
      },
      blocked: viability.status === 'invalid',
      blockReason: viability.status === 'invalid' ? 'target_not_viable' : '',
    }));
  }

  if (targetAnalysis) {
    signals.push(createAdaptiveSignal({
      adaptive: safeAdaptive,
      id: buildBrainEvidenceId(signalPrefix, 'logging_coverage'),
      category: BRAIN_SIGNAL_CATEGORIES.behavior,
      basis: BRAIN_EVIDENCE_BASIS.execution,
      value: targetAnalysis.loggingCoverageScore ?? null,
      severity: Number(targetAnalysis.loggingCoverageScore ?? 0) < 35 ? 'caution' : 'good',
      confidence: confidence?.label || 'low',
      evidence: {
        score: targetAnalysis.loggingCoverageScore ?? null,
      },
      blocked: Number(targetAnalysis.loggingCoverageScore ?? 0) < 35,
      blockReason: Number(targetAnalysis.loggingCoverageScore ?? 0) < 35 ? 'low_logging_coverage' : '',
    }));

    if (targetAnalysis.execution) {
      const executionBasis = targetAnalysis.execution.basis || 'planned_target_fallback';
      signals.push(createAdaptiveSignal({
        adaptive: safeAdaptive,
        id: buildBrainEvidenceId(signalPrefix, 'execution_intake_basis'),
        category: BRAIN_SIGNAL_CATEGORIES.behavior,
        basis: executionBasis === 'actual_logged_intake' ? BRAIN_EVIDENCE_BASIS.execution : BRAIN_EVIDENCE_BASIS.plan,
        value: executionBasis,
        severity: executionBasis === 'actual_logged_intake' ? 'good' : 'caution',
        confidence: targetAnalysis.execution?.reliability?.confidence || confidence?.label || 'low',
        evidence: {
          averageIntakeKcal: targetAnalysis.execution.averageIntakeKcal ?? null,
          actualAverageLoggedKcal: targetAnalysis.execution.actualAverageLoggedKcal ?? null,
          plannedAverageTargetKcal: targetAnalysis.execution.plannedAverageTargetKcal ?? null,
          diagnostics: normalizeEvidenceList(targetAnalysis.execution.diagnostics),
        },
        blocked: executionBasis !== 'actual_logged_intake',
        blockReason: executionBasis !== 'actual_logged_intake' ? 'execution_reliability_insufficient' : '',
      }));
    }

    signals.push(createAdaptiveSignal({
      adaptive: safeAdaptive,
      id: buildBrainEvidenceId(signalPrefix, 'weight_trend'),
      category: BRAIN_SIGNAL_CATEGORIES.progress,
      basis: BRAIN_EVIDENCE_BASIS.outcome,
      value: targetAnalysis.weightTrend?.ready ? targetAnalysis.weightTrend.direction : 'missing',
      severity: targetAnalysis.weightTrend?.ready ? 'info' : 'caution',
      confidence: targetAnalysis.weightTrend?.ready ? confidence?.label || 'low' : 'low',
      evidence: targetAnalysis.weightTrend || null,
      blocked: !targetAnalysis.weightTrend?.ready,
      blockReason: !targetAnalysis.weightTrend?.ready ? 'weight_trend_missing' : '',
    }));

    if (Array.isArray(targetAnalysis.notes)) {
      targetAnalysis.notes
        .filter((note) => String(note || '').startsWith('alignment:'))
        .forEach((note) => {
          const value = String(note).replace('alignment:', '');
          signals.push(createAdaptiveSignal({
            adaptive: safeAdaptive,
            id: buildBrainEvidenceId(signalPrefix, 'target_alignment', value),
            category: BRAIN_SIGNAL_CATEGORIES.target,
            basis: BRAIN_EVIDENCE_BASIS.plan,
            value,
            severity: ['materially_misaligned', 'strongly_misaligned'].includes(value) ? 'caution' : 'info',
            confidence: confidence?.label || 'low',
            evidence: { note },
          }));
        });
    }
  }

  const metabolism = safeAdaptive?.metabolism || targetAnalysis?.metabolism || null;
  let metabolismEvidence = null;

  if (metabolism) {
    const metabolismBlocked = !metabolism.canInformRecommendations;
    const metabolismBlockReason = metabolism.status === 'rejected'
      ? 'observed_tdee_implausible'
      : metabolism.status !== 'available'
        ? 'observed_tdee_insufficient_data'
        : metabolismBlocked
          ? 'observed_tdee_low_confidence'
          : '';
    const metabolismSignal = createAdaptiveSignal({
      adaptive: safeAdaptive,
      id: 'signal.metabolism.observed_tdee',
      category: BRAIN_SIGNAL_CATEGORIES.metabolism,
      source: 'metabolism',
      window: metabolism.evidenceWindow || null,
      basis: BRAIN_EVIDENCE_BASIS.mixed,
      value: metabolism.observedTdeeEstimate ?? metabolism.status ?? 'insufficient',
      severity: metabolism.status === 'rejected' ? 'warning' : metabolismBlocked ? 'caution' : 'info',
      confidence: metabolism.confidence === 'insufficient' ? 'none' : metabolism.confidence,
      dataQuality: metabolism.dataQuality || null,
      evidence: {
        formulaTdee: metabolism.formulaTdee ?? null,
        observedTdeeEstimate: metabolism.observedTdeeEstimate ?? null,
        differenceFromFormulaKcal: metabolism.differenceFromFormulaKcal ?? null,
        differenceFromFormulaPercent: metabolism.differenceFromFormulaPercent ?? null,
        recommendedUse: metabolism.recommendedUse || 'formula_tdee_only',
        canOverrideFormulaTdee: false,
        canTriggerTargetChangeAlone: false,
      },
      blocked: metabolismBlocked,
      blockReason: metabolismBlockReason,
    });

    if (metabolismSignal) {
      signals.push(metabolismSignal);
      metabolismEvidence = createBrainEvidence({
        id: 'evidence.metabolism.observed_tdee',
        type: 'observed_tdee_estimate',
        source: 'metabolism',
        subject: 'observed_tdee',
        basis: BRAIN_EVIDENCE_BASIS.mixed,
        window: metabolism.evidenceWindow || null,
        signalIds: [metabolismSignal.id],
        confidence: metabolism.confidence === 'insufficient' ? 'none' : metabolism.confidence,
        dataQuality: metabolism.dataQuality || null,
        summary: metabolism.status === 'available'
          ? 'Observed TDEE is available as confidence-scored supporting evidence.'
          : 'Observed TDEE is not reliable enough to drive recommendation selection.',
        reasons: metabolism.reasons || [],
        payload: {
          status: metabolism.status || 'insufficient',
          formulaTdee: metabolism.formulaTdee ?? null,
          observedTdeeEstimate: metabolism.observedTdeeEstimate ?? null,
          confidence: metabolism.confidence || 'insufficient',
          recommendedUse: metabolism.recommendedUse || 'formula_tdee_only',
          canInformRecommendations: Boolean(metabolism.canInformRecommendations),
          canOverrideFormulaTdee: false,
          canTriggerTargetChangeAlone: false,
        },
      });
    }
  }

  const normalizedSignals = signals.filter(Boolean);
  const evidenceId = buildBrainEvidenceId('evidence', 'adaptive', type, 'recommendation_basis');
  const evidence = createBrainEvidence({
    id: evidenceId,
    type: 'recommendation_basis',
    source: 'adaptive',
    subject: type,
    basis: getRecommendationBasis(type),
    window: getAdaptiveWindow(safeAdaptive),
    signalIds: normalizedSignals.map((signal) => signal.id),
    confidence: confidence?.label || 'low',
    dataQuality,
    summary: safeRecommendation?.rationale || '',
    reasons: [
      ...normalizeEvidenceList(viability?.reasons),
      ...normalizeEvidenceList(targetAnalysis?.confidence?.reasons),
      ...normalizeEvidenceList(targetAnalysis?.notes),
    ],
    payload: {
      recommendationType: type,
      suggestedChanges: safeRecommendation?.suggestedChanges || null,
    },
  });

  const decision = createBrainDecision({
    id: buildBrainEvidenceId('decision', 'adaptive', type),
    type: 'recommendation',
    recommendationType: type,
    selectedAction: type,
    evidenceIds: [evidence, metabolismEvidence].filter(Boolean).map((entry) => entry.id),
    confidence: confidence?.label || 'low',
    confidenceSource: targetAnalysis?.confidence ? 'adaptive.targetAnalysis.confidence' : 'adaptive.recommendation.confidence',
    explanationKey: `adaptive.${type}`,
    payload: safeRecommendation,
  });

  return {
    signals: normalizedSignals,
    evidence: [evidence, metabolismEvidence].filter(Boolean),
    decision,
    dataQuality,
  };
}
