import { describe, expect, it } from 'vitest';
import {
  createRecommendationCandidate,
  selectRecommendationCandidates,
  unwrapSelectedCandidatePayloads,
} from './recommendationCandidates';

describe('recommendation candidate selection', () => {
  it('normalizes deterministic candidate fields', () => {
    const candidate = createRecommendationCandidate({
      id: 'calorie.high.range',
      category: 'calories',
      tone: 'warning',
      priority: 80,
      confidence: 0.8,
      screenEligibility: ['insights'],
    });

    expect(candidate).toMatchObject({
      id: 'calorie.high.range',
      dedupeKey: 'calories',
      category: 'calories',
      severity: 'warning',
      priorityScore: 80,
      confidence: 'high',
      screenEligibility: ['insights'],
      wordingKey: 'calorie.high.range',
    });
  });

  it('preserves additive evidence metadata without changing the existing payload contract', () => {
    const candidate = createRecommendationCandidate({
      id: 'adaptive.improve_logging_first',
      category: 'loggingCoverage',
      tone: 'info',
      priorityScore: 70,
      confidence: 'low',
      evidence: {
        recommendationType: 'improve_logging_first',
      },
      evidenceIds: ['evidence.adaptive.improve_logging_first.recommendation_basis'],
      signalIds: ['signal.adaptive.improve_logging_first.logging_coverage'],
      brainEvidence: [{ id: 'evidence.adaptive.improve_logging_first.recommendation_basis' }],
      brainSignals: [{ id: 'signal.adaptive.improve_logging_first.logging_coverage' }],
      dataQuality: { score: 20, coverage: 20, reasons: ['very_low_logging_coverage'] },
      decision: {
        id: 'decision.adaptive.improve_logging_first',
        recommendationType: 'improve_logging_first',
        evidenceIds: ['evidence.adaptive.improve_logging_first.recommendation_basis'],
        confidence: 'low',
      },
      payload: { type: 'improve_logging_first' },
    });

    expect(candidate.payload).toEqual({ type: 'improve_logging_first' });
    expect(candidate.evidence.recommendationType).toBe('improve_logging_first');
    expect(candidate.evidenceIds).toEqual(['evidence.adaptive.improve_logging_first.recommendation_basis']);
    expect(candidate.signalIds).toEqual(['signal.adaptive.improve_logging_first.logging_coverage']);
    expect(candidate.dataQuality).toMatchObject({ label: 'weak', score: 20, coverage: 20 });
    expect(candidate.decision).toMatchObject({
      id: 'decision.adaptive.improve_logging_first',
      recommendationType: 'improve_logging_first',
      evidenceIds: ['evidence.adaptive.improve_logging_first.recommendation_basis'],
    });
  });

  it('dedupes by meaning and keeps the strongest candidate', () => {
    const selected = selectRecommendationCandidates([
      { id: 'protein.low.soft', dedupeKey: 'macro.protein.low', priorityScore: 60, tone: 'info' },
      { id: 'protein.low.strong', dedupeKey: 'macro.protein.low', priorityScore: 82, tone: 'warning' },
    ]);

    expect(selected).toHaveLength(1);
    expect(selected[0].id).toBe('protein.low.strong');
  });

  it('removes conflicting lower-priority candidates deterministically', () => {
    const selected = selectRecommendationCandidates([
      { id: 'calorie.raise', dedupeKey: 'calorie.adjust.raise', category: 'calories', priorityScore: 75, conflictsWith: ['calorie.adjust.lower'] },
      { id: 'calorie.lower', dedupeKey: 'calorie.adjust.lower', category: 'calories', priorityScore: 90, conflictsWith: ['calorie.adjust.raise'] },
      { id: 'protein.low', dedupeKey: 'macro.protein.low', category: 'protein', priorityScore: 80 },
    ]);

    expect(selected.map((candidate) => candidate.id)).toEqual(['calorie.lower', 'protein.low']);
  });

  it('keeps the stronger evidence-backed candidate when raise and lower calorie decisions conflict', () => {
    const selected = selectRecommendationCandidates([
      {
        id: 'adaptive.consider_raising_calories',
        dedupeKey: 'calorie.adjust.raise',
        category: 'calories',
        priorityScore: 82,
        confidence: 'moderate',
        conflictsWith: ['calorie.adjust.lower'],
        evidenceIds: ['evidence.adaptive.consider_raising_calories.recommendation_basis'],
        decision: {
          id: 'decision.adaptive.consider_raising_calories',
          recommendationType: 'consider_raising_calories',
          evidenceIds: ['evidence.adaptive.consider_raising_calories.recommendation_basis'],
          confidence: 'moderate',
        },
      },
      {
        id: 'adaptive.consider_lowering_calories',
        dedupeKey: 'calorie.adjust.lower',
        category: 'calories',
        priorityScore: 88,
        confidence: 'high',
        conflictsWith: ['calorie.adjust.raise'],
        evidenceIds: ['evidence.adaptive.consider_lowering_calories.recommendation_basis'],
        decision: {
          id: 'decision.adaptive.consider_lowering_calories',
          recommendationType: 'consider_lowering_calories',
          evidenceIds: ['evidence.adaptive.consider_lowering_calories.recommendation_basis'],
          confidence: 'high',
        },
      },
    ]);

    expect(selected).toHaveLength(1);
    expect(selected[0]).toMatchObject({
      id: 'adaptive.consider_lowering_calories',
      decisionId: 'decision.adaptive.consider_lowering_calories',
      evidenceIds: ['evidence.adaptive.consider_lowering_calories.recommendation_basis'],
    });
  });

  it('filters by screen, minimum priority, and max item limit', () => {
    const selected = selectRecommendationCandidates([
      { id: 'today-only', dedupeKey: 'today-only', priorityScore: 99, screenEligibility: ['today'] },
      { id: 'weak-insight', dedupeKey: 'weak-insight', priorityScore: 40, screenEligibility: ['insights'] },
      { id: 'strong-insight', dedupeKey: 'strong-insight', priorityScore: 90, screenEligibility: ['insights'] },
      { id: 'second-insight', dedupeKey: 'second-insight', priorityScore: 80, screenEligibility: ['insights'] },
    ], { screen: 'insights', minPriorityScore: 55, maxItems: 1 });

    expect(selected.map((candidate) => candidate.id)).toEqual(['strong-insight']);
  });

  it('unwraps selected payloads for existing surface presentation contracts', () => {
    const selected = selectRecommendationCandidates([
      { id: 'card-a', dedupeKey: 'card-a', priorityScore: 80, payload: { id: 'card-a', title: 'A' } },
    ]);

    expect(unwrapSelectedCandidatePayloads(selected)).toEqual([{ id: 'card-a', title: 'A' }]);
  });
});
