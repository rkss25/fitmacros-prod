import { describe, expect, it } from 'vitest';

import {
  buildCuratedFoodLogInput,
  CURATED_FOODS,
  filterCuratedFoods,
} from './curatedFoods';
import { hasFoodIcon } from './foodIcons';

describe('curated foods', () => {
  it('ships 20 basic foods with complete meal-composer-compatible values', () => {
    expect(CURATED_FOODS).toHaveLength(20);

    CURATED_FOODS.forEach((food) => {
      expect(food.id).toMatch(/^curated-/);
      expect(food.name).toBeTruthy();
      expect(['breakfast', 'lunch', 'dinner', 'snack']).toContain(food.category);
      expect(hasFoodIcon(food.foodIconId)).toBe(true);
      expect(food.defaultServings).toBeGreaterThan(0);
      expect(food.proteinG).toBeGreaterThanOrEqual(0);
      expect(food.carbsG).toBeGreaterThanOrEqual(0);
      expect(food.fatG).toBeGreaterThanOrEqual(0);
      expect(food.kcal).toBeGreaterThanOrEqual(0);
      expect(food.favorite).toBe(false);
      expect(food.recurringLog.enabled).toBe(false);
    });
  });

  it('filters curated foods by category and search keywords', () => {
    expect(filterCuratedFoods({ category: 'breakfast' }).every((food) => food.category === 'breakfast')).toBe(true);
    expect(filterCuratedFoods({ searchText: 'whey' }).map((food) => food.id)).toEqual(['curated-protein-shake']);
    expect(filterCuratedFoods({ category: 'snack', searchText: 'fruit' }).map((food) => food.id)).toEqual([
      'curated-banana',
      'curated-apple',
    ]);
  });

  it('builds a custom log payload from a curated food', () => {
    const proteinShake = CURATED_FOODS.find((food) => food.id === 'curated-protein-shake');

    expect(buildCuratedFoodLogInput(proteinShake)).toEqual({
      templateName: 'Protein Shake',
      category: 'snack',
      foodIconId: 'protein-shake',
      servings: 1,
      proteinG: 25,
      carbsG: 4,
      fatG: 2,
      kcal: 140,
    });
  });
});

// FILE: /src/domain/curatedFoods.test.js
