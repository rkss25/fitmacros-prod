import { describe, expect, it } from 'vitest';

import {
  calculateMealComposerCalories,
  createQuickLogMealDraft,
  createTemplateMealDraft,
  hasAuthoritativeMealComposerCalories,
  mealComposerDraftSources,
  shouldAutofillMealComposerCalories,
} from './mealComposerDraft';

describe('mealComposerDraft', () => {
  it('builds route-specific drafts from the shared base shape', () => {
    expect(createQuickLogMealDraft({ name: 'Eggs' })).toMatchObject({
      name: 'Eggs',
      category: 'breakfast',
      servings: '1',
      saveAsTemplate: false,
    });

    expect(createTemplateMealDraft({ name: 'Eggs' })).toMatchObject({
      name: 'Eggs',
      category: 'breakfast',
      defaultServings: '1',
    });
  });

  it('uses the same macro calorie calculation for both composer intents', () => {
    expect(calculateMealComposerCalories({ proteinG: '8', carbsG: '10', fatG: '2.5' })).toBe(94.5);
  });

  it('treats scanner calories as authoritative when present', () => {
    expect(hasAuthoritativeMealComposerCalories({ kcal: '90' })).toBe(true);
    expect(hasAuthoritativeMealComposerCalories({ kcal: '0' })).toBe(true);
    expect(hasAuthoritativeMealComposerCalories({ kcal: '' })).toBe(false);
  });

  it('auto-fills calories only for manual composer drafts', () => {
    expect(shouldAutofillMealComposerCalories({
      open: true,
      caloriesManuallyEdited: false,
      draftSource: mealComposerDraftSources.manual,
    })).toBe(true);

    expect(shouldAutofillMealComposerCalories({
      open: true,
      caloriesManuallyEdited: false,
      draftSource: mealComposerDraftSources.scanner,
    })).toBe(false);

    expect(shouldAutofillMealComposerCalories({
      open: true,
      caloriesManuallyEdited: false,
      draftSource: mealComposerDraftSources.template,
    })).toBe(false);

    expect(shouldAutofillMealComposerCalories({
      open: true,
      caloriesManuallyEdited: false,
      draftSource: mealComposerDraftSources.manual,
      hasExternalDraft: true,
    })).toBe(false);
  });
});
