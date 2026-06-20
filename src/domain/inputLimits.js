export const INPUT_LIMITS = Object.freeze({
  foodName: Object.freeze({ maxLength: 100 }),
  mealDescription: Object.freeze({ maxLength: 2000 }),
  mealServings: Object.freeze({ min: 0.25, max: 20, step: 0.25 }),
  mealCalories: Object.freeze({ min: 0, max: 5000, step: 1 }),
  mealProteinG: Object.freeze({ min: 0, max: 500, step: 1 }),
  mealCarbsG: Object.freeze({ min: 0, max: 800, step: 1 }),
  mealFatG: Object.freeze({ min: 0, max: 300, step: 1 }),
  adjustmentCalories: Object.freeze({ min: -5000, max: 5000, step: 1 }),
  adjustmentMacroG: Object.freeze({ min: -500, max: 500, step: 1 }),
  heightCm: Object.freeze({ min: 100, max: 260, step: 1 }),
  weightKg: Object.freeze({ min: 25, max: 400, step: 0.1 }),
  targetCalories: Object.freeze({ min: 800, max: 8000, step: 10 }),
  targetProteinG: Object.freeze({ min: 0, max: 1000, step: 1 }),
  targetCarbsG: Object.freeze({ min: 0, max: 1000, step: 1 }),
  targetFatG: Object.freeze({ min: 0, max: 1000, step: 1 }),
});

export function getInputLimit(key) {
  return INPUT_LIMITS[key] || {};
}
