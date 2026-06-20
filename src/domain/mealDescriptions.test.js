import { describe, expect, it } from 'vitest';
import { cleanMealDescription } from './mealDescriptions';

describe('meal descriptions domain', () => {
  it('cleans spacing, blank lines, and the first letter without rewriting the description', () => {
    expect(
      cleanMealDescription('  homemade   tapsilog  \n\n\n garlic   rice\tand egg  ')
    ).toBe('Homemade tapsilog\n\ngarlic rice and egg');
  });

  it('normalizes line endings and removes control characters', () => {
    expect(cleanMealDescription('  tuna\u0000  bowl\r\nwith   rice  ')).toBe('Tuna bowl\nwith rice');
  });

  it('respects a caller-provided max length after cleanup', () => {
    expect(cleanMealDescription('  grilled   chicken   rice  ', 15)).toBe('Grilled chicken');
  });

  it('returns an empty string for blank descriptions', () => {
    expect(cleanMealDescription('     \n\n   ')).toBe('');
  });
});
