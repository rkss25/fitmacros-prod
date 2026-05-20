import { describe, expect, it } from 'vitest';

import {
  buildCuratedFoodLogInput,
  CURATED_FOODS,
  filterCuratedFoods,
} from './curatedFoods';
import { hasFoodIcon } from './foodIcons';

describe('curated foods', () => {
  it('ships 10 curated meal foods with complete meal-composer-compatible values', () => {
    expect(CURATED_FOODS).toHaveLength(10);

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
    expect(filterCuratedFoods({ searchText: 'whey' }).map((food) => food.id)).toEqual(['curated-protein-oats-banana']);
    expect(filterCuratedFoods({ category: 'lunch', searchText: 'wrap' }).map((food) => food.id)).toEqual([
      'curated-turkey-avocado-wrap',
    ]);
  });

  it('builds a custom log payload from a curated food', () => {
    const chickenRice = CURATED_FOODS.find((food) => food.id === 'curated-chicken-rice-broccoli');

    expect(buildCuratedFoodLogInput(chickenRice)).toEqual({
      templateName: 'Chicken Rice & Broccoli',
      category: 'lunch',
      foodIconId: 'meal-chicken-rice-broccoli',
      servings: 1,
      proteinG: 42,
      carbsG: 50,
      fatG: 9,
      kcal: 460,
    });
  });
});

// FILE: /src/domain/curatedFoods.test.js
