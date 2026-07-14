import { describe, expect, it } from 'vitest';
import { buildAdaptiveRecommendationEvidence, buildBrainEvidenceId } from './evidenceBuilders';
import { createBrainDecisionLedger } from './decisionLedger';
import { createBrainDataQuality, createBrainDecision, createBrainEvidence, createBrainSignal } from './evidenceTypes';

const adaptiveBase = {
  viability: {
    status: 'valid',
    reasons: [],
    canAnalyze: true,
  },
  targetAnalysis: {
    confidence: {
      label: 'high',
      reasons: ['strong_logging_coverage', 'weight_trend_ready'],
    },
    weightTrend: {
      ready: true,
      direction: 'down',
    },
    loggingCoverageScore: 88,
    notes: ['alignment:materially_misaligned'],
  },
  recommendation: {
    type: 'consider_revised_recommendation',
    rationale: 'Current targets remain viable, but they are meaningfully misaligned from the engine recommendation.',
  },
};

describe('brain evidence primitives', () => {
  it('creates normalized signals, evidence, decisions, and data quality records', () => {
    const dataQuality = createBrainDataQuality({ score: 82, coverage: 86, reasons: ['strong_logging_coverage'] });
    const signal = createBrainSignal({
      id: 'signal.test.logging',
      category: 'behavior',
      source: 'test',
      basis: 'execution',
      value: 86,
      confidence: 88,
      dataQuality,
    });
    const evidence = createBrainEvidence({
      id: 'evidence.test.logging',
      type: 'recommendation_basis',
      source: 'test',
      signalIds: [signal.id],
      confidence: 'medium',
      dataQuality,
    });
    const decision = createBrainDecision({
      id: 'decision.test.keep',
      recommendationType: 'keep_current_target',
      evidenceIds: [evidence.id],
      confidence: 'medium',
    });

    expect(dataQuality).toMatchObject({ label: 'strong', score: 82, coverage: 86 });
    expect(signal).toMatchObject({ id: 'signal.test.logging', confidence: 'high', basis: 'execution' });
    expect(evidence).toMatchObject({ id: 'evidence.test.logging', confidence: 'moderate' });
    expect(decision).toMatchObject({ id: 'decision.test.keep', confidence: 'moderate' });
  });

  it('builds deterministic ids for evidence records', () => {
    expect(buildBrainEvidenceId('Evidence', 'Adaptive', 'Fix Target First')).toBe('evidence.adaptive.fix_target_first');
  });

  it('packages adaptive recommendation evidence and a decision ledger', () => {
    const evidencePackage = buildAdaptiveRecommendationEvidence({ adaptive: adaptiveBase });
    const ledger = createBrainDecisionLedger({
      signals: evidencePackage.signals,
      evidence: evidencePackage.evidence,
      decisions: [evidencePackage.decision],
    });

    expect(evidencePackage.dataQuality.label).toBe('strong');
    expect(evidencePackage.signals.map((signal) => signal.category)).toContain('target');
    expect(evidencePackage.evidence[0]).toMatchObject({
      id: 'evidence.adaptive.consider_revised_recommendation.recommendation_basis',
      subject: 'consider_revised_recommendation',
    });
    expect(evidencePackage.decision).toMatchObject({
      id: 'decision.adaptive.consider_revised_recommendation',
      evidenceIds: ['evidence.adaptive.consider_revised_recommendation.recommendation_basis'],
      confidenceSource: 'adaptive.targetAnalysis.confidence',
    });
    expect(ledger.decisionIds).toEqual(['decision.adaptive.consider_revised_recommendation']);
  });

  it('marks missing outcome data as lower-quality evidence instead of silent certainty', () => {
    const evidencePackage = buildAdaptiveRecommendationEvidence({
      adaptive: {
        ...adaptiveBase,
        targetAnalysis: {
          ...adaptiveBase.targetAnalysis,
          confidence: { label: 'low', reasons: ['limited_recent_data_volume'] },
          weightTrend: { ready: false, direction: null },
          loggingCoverageScore: 70,
          notes: [],
        },
        recommendation: {
          type: 'keep_current_target',
          rationale: 'Current targets appear viable and reasonably sustainable based on recent execution.',
        },
      },
    });

    const weightTrendSignal = evidencePackage.signals.find((signal) => signal.id.endsWith('.weight_trend'));

    expect(evidencePackage.dataQuality.label).toBe('limited');
    expect(weightTrendSignal).toMatchObject({
      value: 'missing',
      blocked: true,
      blockReason: 'weight_trend_missing',
      confidence: 'low',
    });
  });
});
