import { describe, expect, it } from 'vitest';

import {
  hasRequiredMealComposerDetails,
  hasRequiredMealComposerNutrition,
} from './mealComposerValidation';

const validForm = {
  name: 'Chicken rice bowl',
  category: 'lunch',
  servings: '1',
  proteinG: '30',
  carbsG: '45',
  fatG: '8',
  kcal: '372',
};

describe('mealComposerValidation', () => {
  it('accepts complete meal composer details', () => {
    expect(hasRequiredMealComposerDetails(validForm)).toBe(true);
  });

  it('rejects blank macro fields before they can be coerced to zero', () => {
    expect(
      hasRequiredMealComposerDetails({
        ...validForm,
        proteinG: '',
        carbsG: '',
        fatG: '',
        kcal: '0',
      })
    ).toBe(false);
  });

  it('rejects zero-calorie meals even when macro fields contain zeroes', () => {
    expect(
      hasRequiredMealComposerNutrition({
        servings: '1',
        proteinG: '0',
        carbsG: '0',
        fatG: '0',
        kcal: '0',
      })
    ).toBe(false);
  });

  it('allows individual zero macros when the meal still has positive calories', () => {
    expect(
      hasRequiredMealComposerNutrition({
        servings: '1',
        proteinG: '0',
        carbsG: '0',
        fatG: '11',
        kcal: '99',
      })
    ).toBe(true);
  });

  it('supports template forms that use defaultServings', () => {
    expect(
      hasRequiredMealComposerDetails({
        ...validForm,
        servings: undefined,
        defaultServings: '1',
      })
    ).toBe(true);
  });
});
