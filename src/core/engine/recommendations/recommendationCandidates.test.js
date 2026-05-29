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
