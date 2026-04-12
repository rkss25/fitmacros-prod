import { describe, expect, it } from 'vitest';
import { computeRecommendations } from './recommendations';

describe('engine recommendations', () => {
  it('returns null when no adaptive recommendation exists', () => {
    expect(computeRecommendations({ adaptive: null })).toBe(null);
  });

  it('packages adaptive recommendation and suggested adjustment', () => {
    const result = computeRecommendations({
      adaptive: {
        recommendation: { type: 'keep_current_target' },
        suggestedAdjustment: { type: 'hold_current_targets' },
      },
    });

    expect(result.primary.type).toBe('keep_current_target');
    expect(result.suggestedAdjustment.type).toBe('hold_current_targets');
  });
});
