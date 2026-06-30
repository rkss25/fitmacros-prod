import { calculateCaloriesFromMacros } from '../../domain/macros';
import { roundRecommendedCalories } from '../utils/calories';

export const mealComposerDraftSources = Object.freeze({
  manual: 'manual',
  scanner: 'scanner',
  template: 'template',
});

export const mealComposerCategoryOptions = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
];

const baseMealComposerDraft = {
  category: 'breakfast',
  name: '',
  foodIconId: '',
  foodImage: null,
  pendingFoodImage: null,
  description: '',
  proteinG: '',
  carbsG: '',
  fatG: '',
};

export function createQuickLogMealDraft(overrides = {}) {
  return {
    ...baseMealComposerDraft,
    servings: '1',
    kcal: '',
    saveAsTemplate: false,
    ...overrides,
  };
}

export function createTemplateMealDraft(overrides = {}) {
  return {
    ...baseMealComposerDraft,
    defaultServings: '1',
    kcal: '0',
    ...overrides,
  };
}

export function calculateMealComposerCalories(form = {}) {
  return roundRecommendedCalories(calculateCaloriesFromMacros({
    proteinG: form.proteinG,
    carbsG: form.carbsG,
    fatG: form.fatG,
  }));
}

export function hasAuthoritativeMealComposerCalories(form = {}) {
  const value = form.kcal;
  if (value === null || value === undefined || value === '') {
    return false;
  }

  const numericValue = Number(value);
  return Number.isFinite(numericValue) && numericValue >= 0;
}

export function shouldAutofillMealComposerCalories({
  open,
  caloriesManuallyEdited,
  draftSource,
  hasExternalDraft = false,
} = {}) {
  return Boolean(open)
    && !hasExternalDraft
    && !caloriesManuallyEdited
    && draftSource === mealComposerDraftSources.manual;
}
