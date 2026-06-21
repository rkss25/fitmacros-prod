import { describe, expect, it } from 'vitest';

import {
  calculateQuickAddMacroCalories,
  resolveQuickAddCaloriesForSave,
  shouldTreatInitialCaloriesAsManual,
} from './QuickAddComposer.helpers';

describe('QuickAddComposer calorie helpers', () => {
  it('does not treat impossible zero scanner calories as manually edited', () => {
    const form = { proteinG: '8', carbsG: '10', fatG: '2.5', kcal: '0' };

    expect(calculateQuickAddMacroCalories(form)).toBe(94.5);
    expect(shouldTreatInitialCaloriesAsManual(form)).toBe(false);
    expect(resolveQuickAddCaloriesForSave(form, 94.5)).toBe('94.5');
  });

  it('keeps positive scanner calories as manually supplied values', () => {
    const form = { proteinG: '8', carbsG: '10', fatG: '2.5', kcal: '90' };

    expect(shouldTreatInitialCaloriesAsManual(form)).toBe(true);
    expect(resolveQuickAddCaloriesForSave(form, 94.5)).toBe('90');
  });

  it('allows true zero-calorie entries when macros are also zero', () => {
    const form = { proteinG: '0', carbsG: '0', fatG: '0', kcal: '0' };

    expect(shouldTreatInitialCaloriesAsManual(form)).toBe(true);
    expect(resolveQuickAddCaloriesForSave(form, 0)).toBe('0');
  });
});
