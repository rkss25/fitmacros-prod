import { describe, expect, it } from 'vitest';

import { formatRecommendedCalories, roundRecommendedCalories } from './calories';

describe('recommended calorie helpers', () => {
  it('rounds recommended calories to whole numbers from one shared helper', () => {
    expect(roundRecommendedCalories(94.5)).toBe(95);
    expect(roundRecommendedCalories('94.4')).toBe(94);
    expect(roundRecommendedCalories(null)).toBe(0);
  });

  it('formats recommended calories without decimal places', () => {
    expect(formatRecommendedCalories(94.5)).toBe('95');
  });
});
