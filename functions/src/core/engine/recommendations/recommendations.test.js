import { describe, expect, it } from 'vitest';
import { computeRecommendations } from './recommendations';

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
});
