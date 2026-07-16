import { describe, expect, it } from 'vitest';
import { computeRecommendations } from './recommendations';

function buildAdaptiveFixture(overrides = {}) {
  return {
    viability: {
      status: 'valid',
      reasons: [],
      canAnalyze: true,
      ...(overrides.viability || {}),
    },
    targetAnalysis: {
      confidence: {
        label: 'high',
        reasons: ['strong_logging_coverage', 'weight_trend_ready'],
      },
      sustainability: { label: 'sustainable' },
      aggressiveness: { label: 'balanced' },
      distributionQuality: { label: 'acceptable' },
      weightTrend: { ready: true, direction: 'down' },
      loggingCoverageScore: 88,
      notes: [],
      ...(overrides.targetAnalysis || {}),
    },
    recommendation: {
      type: 'keep_current_target',
      rationale: 'Current targets appear viable and reasonably sustainable based on recent execution.',
      ...(overrides.recommendation || {}),
    },
    suggestedAdjustment: overrides.suggestedAdjustment || null,
  };
}

describe('engine recommendations', () => {
  it('returns null when no adaptive recommendation exists', () => {
    expect(computeRecommendations({ adaptive: null })).toBe(null);
  });

  it('packages adaptive recommendation and suggested adjustment through selected candidates', () => {
    const result = computeRecommendations({
      adaptive: {
        recommendation: { type: 'keep_current_target' },
        suggestedAdjustment: { type: 'hold_current_targets' },
      },
    });

    expect(result.primary.type).toBe('keep_current_target');
    expect(result.suggestedAdjustment.type).toBe('hold_current_targets');
    expect(result.candidates).toHaveLength(1);
    expect(result.selectedCandidates).toHaveLength(1);
    expect(result.selectedCandidates[0]).toMatchObject({
      id: 'adaptive.keep_current_target',
      dedupeKey: 'target.keep.current',
      category: 'calories',
      wordingKey: 'adaptive.keep_current_target',
    });
  });

  it('attaches an evidence-backed decision ledger while preserving recommendation payloads', () => {
    const result = computeRecommendations({
      adaptive: buildAdaptiveFixture({
        recommendation: {
          type: 'consider_revised_recommendation',
          rationale: 'Current targets remain viable, but they are meaningfully misaligned from the engine recommendation.',
        },
        targetAnalysis: {
          notes: ['alignment:materially_misaligned'],
        },
      }),
    });

    expect(result.primary.type).toBe('consider_revised_recommendation');
    expect(result.selectedCandidates[0].payload).toBe(result.primary);
    expect(result.selectedCandidates[0].evidenceIds).toEqual([
      'evidence.adaptive.consider_revised_recommendation.recommendation_basis',
    ]);
    expect(result.selectedCandidates[0].decision).toMatchObject({
      id: 'decision.adaptive.consider_revised_recommendation',
      recommendationType: 'consider_revised_recommendation',
      confidenceSource: 'adaptive.targetAnalysis.confidence',
    });
    expect(result.decisionLedger).toMatchObject({
      version: 'brain_evidence_v1',
      evidenceIds: ['evidence.adaptive.consider_revised_recommendation.recommendation_basis'],
      decisionIds: ['decision.adaptive.consider_revised_recommendation'],
    });
    expect(result.evidence.signals.some((signal) => signal.id.includes('target_alignment'))).toBe(true);
  });

  it('brain_evidence_low_logging_blocks_target_adjustment', () => {
    const result = computeRecommendations({
      adaptive: buildAdaptiveFixture({
        recommendation: {
          type: 'improve_logging_first',
          rationale: 'Recent logging coverage is too limited for a confident recommendation.',
        },
        targetAnalysis: {
          confidence: { label: 'low', reasons: ['very_low_logging_coverage', 'limited_recent_data_volume'] },
          loggingCoverageScore: 18,
          weightTrend: { ready: false, direction: null },
          notes: [],
        },
      }),
    });

    const candidate = result.selectedCandidates[0];
    const loggingSignal = candidate.brainSignals.find((signal) => signal.id.endsWith('.logging_coverage'));

    expect(result.primary.type).toBe('improve_logging_first');
    expect(candidate.dataQuality).toMatchObject({ label: 'weak', coverage: 18 });
    expect(loggingSignal).toMatchObject({
      basis: 'execution',
      blocked: true,
      blockReason: 'low_logging_coverage',
    });
    expect(candidate.decision.evidenceIds).toEqual(candidate.evidenceIds);
  });

  it('does not create a recommendation from memory alone', () => {
    const result = computeRecommendations({
      memory: {
        patterns: [
          {
            type: 'recurring_calorie_overshoot',
            status: 'active',
            classification: 'risk',
            canInformFutureGuidance: true,
            canInfluenceGuidance: true,
          },
        ],
      },
    });

    expect(result).toBeNull();
  });

  it('uses active memory as supporting evidence without letting memory select a target change', () => {
    const memory = {
      confidence: 'high',
      confidenceScore: 84,
      patterns: [
        {
          type: 'recurring_logging_gap',
          status: 'active',
          classification: 'risk',
          confidence: 'high',
          confidenceScore: 84,
          canInformFutureGuidance: true,
          canInfluenceGuidance: true,
          canTriggerTargetChangeAlone: false,
        },
      ],
      evidence: {
        evidence: [
          { id: 'evidence.memory.recurring_logging_gap', subject: 'recurring_logging_gap' },
        ],
        signals: [
          { id: 'signal.memory.recurring_logging_gap' },
        ],
      },
    };
    const result = computeRecommendations({
      adaptive: buildAdaptiveFixture({
        recommendation: {
          type: 'improve_logging_first',
          rationale: 'Recent logging coverage is too limited for a confident recommendation.',
        },
        targetAnalysis: {
          confidence: { label: 'low', reasons: ['very_low_logging_coverage'] },
          loggingCoverageScore: 20,
          weightTrend: { ready: false, direction: null },
        },
      }),
      memory,
    });

    expect(result.primary.type).toBe('improve_logging_first');
    expect(result.selectedCandidates[0].priorityScore).toBe(70);
    expect(result.selectedCandidates[0].evidenceIds).toContain('evidence.memory.recurring_logging_gap');
    expect(result.selectedCandidates[0].decision.evidenceIds).toContain('evidence.memory.recurring_logging_gap');
    expect(result.selectedCandidates[0].decision.payload).toMatchObject({
      memorySupportTypes: ['recurring_logging_gap'],
      memoryCanTriggerTargetChangeAlone: false,
    });
  });

  it('brain_evidence_weight_trend_missing_reduces_confidence', () => {
    const result = computeRecommendations({
      adaptive: buildAdaptiveFixture({
        recommendation: {
          type: 'keep_current_target',
          rationale: 'Current targets appear viable and reasonably sustainable based on recent execution.',
        },
        targetAnalysis: {
          confidence: { label: 'low', reasons: ['limited_recent_data_volume'] },
          loggingCoverageScore: 76,
          weightTrend: { ready: false, direction: null },
          notes: [],
        },
      }),
    });

    const weightTrendSignal = result.selectedCandidates[0].brainSignals.find((signal) => signal.id.endsWith('.weight_trend'));

    expect(result.selectedCandidates[0].confidence).toBe('low');
    expect(result.selectedCandidates[0].dataQuality.label).toBe('limited');
    expect(weightTrendSignal).toMatchObject({
      basis: 'outcome',
      value: 'missing',
      blocked: true,
      blockReason: 'weight_trend_missing',
      confidence: 'low',
    });
  });

  it('brain_evidence_manual_target_alignment_warns_without_overriding', () => {
    const result = computeRecommendations({
      adaptive: buildAdaptiveFixture({
        recommendation: {
          type: 'consider_revised_recommendation',
          rationale: 'Current targets remain viable, but they are meaningfully misaligned from the engine recommendation.',
          suggestedChanges: { kcal: 1900, proteinG: 170, carbsG: 160, fatG: 60 },
        },
        targetAnalysis: {
          notes: ['alignment:materially_misaligned'],
        },
      }),
    });

    const alignmentSignal = result.selectedCandidates[0].brainSignals.find((signal) => signal.id.includes('target_alignment'));

    expect(result.primary).toMatchObject({
      type: 'consider_revised_recommendation',
      suggestedChanges: { kcal: 1900, proteinG: 170, carbsG: 160, fatG: 60 },
    });
    expect(result.suggestedAdjustment).toBe(null);
    expect(alignmentSignal).toMatchObject({
      category: 'target',
      basis: 'plan',
      value: 'materially_misaligned',
      severity: 'caution',
    });
  });
});
