import { describe, expect, it } from 'vitest';

import { CURATED_FOODS, buildCuratedFoodLogPayload } from './curatedFoods';
import { hasFoodIcon } from './foodIcons';

const EXPECTED_CURATED_FOOD_IDS = [
  'curated-greek-yogurt-berry-bowl',
  'curated-egg-veggie-breakfast',
  'curated-protein-oats-banana',
  'curated-chicken-rice-broccoli',
  'curated-tuna-quinoa-bowl',
  'curated-turkey-avocado-wrap',
  'curated-salmon-sweet-potato-salad',
  'curated-shrimp-rice-bowl',
  'curated-tofu-brown-rice-bowl',
  'curated-beef-potato-veg',
];

describe('CURATED_FOODS', () => {
  it('contains the approved ten curated meals only', () => {
    expect(CURATED_FOODS).toHaveLength(10);
    expect(CURATED_FOODS.map((food) => food.id)).toEqual(EXPECTED_CURATED_FOOD_IDS);
  });

  it('uses valid dedicated food icons and complete nutrition fields', () => {
    CURATED_FOODS.forEach((food) => {
      expect(food.name).toBeTruthy();
      expect(['breakfast', 'lunch', 'dinner', 'snack']).toContain(food.category);
      expect(hasFoodIcon(food.foodIconId)).toBe(true);
      expect(food.defaultServings).toBeGreaterThan(0);
      expect(food.kcal).toBeGreaterThan(0);
      expect(food.proteinG).toBeGreaterThanOrEqual(0);
      expect(food.carbsG).toBeGreaterThanOrEqual(0);
      expect(food.fatG).toBeGreaterThanOrEqual(0);
      expect(Array.isArray(food.keywords)).toBe(true);
      expect(food.keywords.length).toBeGreaterThan(0);
    });
  });
});

describe('buildCuratedFoodLogPayload', () => {
  it('builds a one-off quick-log payload using serving-scaled macros', () => {
    const food = CURATED_FOODS.find((item) => item.id === 'curated-chicken-rice-broccoli');
    const payload = buildCuratedFoodLogPayload(food, 2, 'quick_log');

    expect(payload).toMatchObject({
      templateName: 'Chicken Rice & Broccoli',
      category: 'lunch',
      foodIconId: 'meal-chicken-rice-broccoli',
      servings: 2,
      proteinG: food.proteinG * 2,
      carbsG: food.carbsG * 2,
      fatG: food.fatG * 2,
      kcal: food.kcal * 2,
      source: 'quick_log',
    });
  });
});
