import { describe, expect, it } from 'vitest';

import {
  getInputLimitAttributes,
  limitNumericInput,
  limitTextInput,
  parseBoundedOptionalNumber,
} from './inputBounds';

describe('inputBounds', () => {
  it('keeps food names at the shared 100 character limit', () => {
    expect(limitTextInput('x'.repeat(120), 'foodName')).toHaveLength(100);
    expect(getInputLimitAttributes('foodName')).toMatchObject({ maxLength: 100 });
  });

  it('clamps meal macro and calorie inputs before they can break previews', () => {
    expect(limitNumericInput('999999999', 'mealCalories')).toBe('5000');
    expect(limitNumericInput('999999999', 'mealProteinG')).toBe('500');
    expect(limitNumericInput('999999999', 'mealCarbsG')).toBe('800');
    expect(limitNumericInput('999999999', 'mealFatG')).toBe('300');
  });

  it('supports signed adjustment bounds and numeric projection state', () => {
    expect(limitNumericInput('-999999', 'adjustmentCalories')).toBe('-5000');
    expect(limitNumericInput('999999', 'adjustmentMacroG')).toBe('500');
    expect(parseBoundedOptionalNumber('999999', 'targetCalories')).toBe(8000);
  });
});
