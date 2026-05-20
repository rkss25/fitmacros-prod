import { normalizeFoodIconId } from './foodIcons';
import { normalizeTemplateInput } from './templates';

const CURATED_FOOD_RECORDS = [
  {
    id: 'curated-greek-yogurt-berry-bowl',
    name: 'Greek Yogurt Berry Bowl',
    category: 'breakfast',
    foodIconId: 'meal-greek-yogurt-berry-bowl',
    defaultServings: 1,
    proteinG: 26,
    carbsG: 35,
    fatG: 4,
    kcal: 280,
    keywords: ['greek yogurt', 'berries', 'granola', 'breakfast', 'high protein'],
  },
  {
    id: 'curated-egg-veggie-breakfast',
    name: 'Egg Veggie Breakfast',
    category: 'breakfast',
    foodIconId: 'meal-egg-veggie-breakfast',
    defaultServings: 1,
    proteinG: 24,
    carbsG: 22,
    fatG: 14,
    kcal: 320,
    keywords: ['eggs', 'vegetables', 'breakfast', 'protein'],
  },
  {
    id: 'curated-protein-oats-banana',
    name: 'Protein Oats & Banana',
    category: 'breakfast',
    foodIconId: 'meal-protein-oats-banana',
    defaultServings: 1,
    proteinG: 32,
    carbsG: 58,
    fatG: 9,
    kcal: 430,
    keywords: ['oats', 'banana', 'protein', 'whey', 'breakfast'],
  },
  {
    id: 'curated-chicken-rice-broccoli',
    name: 'Chicken Rice & Broccoli',
    category: 'lunch',
    foodIconId: 'meal-chicken-rice-broccoli',
    defaultServings: 1,
    proteinG: 42,
    carbsG: 50,
    fatG: 9,
    kcal: 460,
    keywords: ['chicken', 'rice', 'broccoli', 'meal prep', 'lunch'],
  },
  {
    id: 'curated-tuna-quinoa-bowl',
    name: 'Tuna Quinoa Bowl',
    category: 'lunch',
    foodIconId: 'meal-tuna-quinoa-bowl',
    defaultServings: 1,
    proteinG: 35,
    carbsG: 45,
    fatG: 10,
    kcal: 430,
    keywords: ['tuna', 'quinoa', 'avocado', 'bowl', 'lunch'],
  },
  {
    id: 'curated-turkey-avocado-wrap',
    name: 'Turkey Avocado Wrap',
    category: 'lunch',
    foodIconId: 'meal-turkey-avocado-wrap',
    defaultServings: 1,
    proteinG: 32,
    carbsG: 38,
    fatG: 16,
    kcal: 420,
    keywords: ['turkey', 'avocado', 'wrap', 'lunch'],
  },
  {
    id: 'curated-salmon-sweet-potato',
    name: 'Salmon Sweet Potato Salad',
    category: 'dinner',
    foodIconId: 'meal-salmon-sweet-potato',
    defaultServings: 1,
    proteinG: 36,
    carbsG: 42,
    fatG: 20,
    kcal: 520,
    keywords: ['salmon', 'sweet potato', 'salad', 'dinner', 'omega'],
  },
  {
    id: 'curated-shrimp-rice-bowl',
    name: 'Shrimp Rice Bowl',
    category: 'dinner',
    foodIconId: 'meal-shrimp-rice-bowl',
    defaultServings: 1,
    proteinG: 34,
    carbsG: 48,
    fatG: 7,
    kcal: 410,
    keywords: ['shrimp', 'rice', 'bowl', 'seafood', 'dinner'],
  },
  {
    id: 'curated-tofu-brown-rice-bowl',
    name: 'Tofu Brown Rice Bowl',
    category: 'dinner',
    foodIconId: 'meal-tofu-brown-rice-bowl',
    defaultServings: 1,
    proteinG: 24,
    carbsG: 55,
    fatG: 14,
    kcal: 450,
    keywords: ['tofu', 'brown rice', 'vegetables', 'plant protein', 'dinner'],
  },
  {
    id: 'curated-beef-potato-veg',
    name: 'Beef Potato & Veg',
    category: 'dinner',
    foodIconId: 'meal-beef-potato-veg',
    defaultServings: 1,
    proteinG: 40,
    carbsG: 45,
    fatG: 22,
    kcal: 540,
    keywords: ['beef', 'potato', 'vegetables', 'dinner'],
  },
];

export const CURATED_FOODS = CURATED_FOOD_RECORDS.map((food) => {
  const normalizedTemplate = normalizeTemplateInput({
    ...food,
    favorite: false,
    foodIconId: normalizeFoodIconId(food.foodIconId),
    recurringLog: { enabled: false },
  });

  return {
    id: food.id,
    ...normalizedTemplate,
    keywords: normalizeKeywords(food.keywords),
  };
});

export function filterCuratedFoods({ searchText = '', category = 'all' } = {}) {
  const normalizedSearch = String(searchText || '').trim().toLowerCase();
  const normalizedCategory = String(category || 'all').trim().toLowerCase();

  return CURATED_FOODS.filter((food) => {
    if (normalizedCategory !== 'all' && food.category !== normalizedCategory) {
      return false;
    }

    if (!normalizedSearch) {
      return true;
    }

    return getCuratedFoodSearchText(food).includes(normalizedSearch);
  });
}

export function buildCuratedFoodLogInput(food = {}) {
  const normalizedFood = normalizeTemplateInput({
    ...food,
    favorite: false,
    recurringLog: { enabled: false },
  });

  return {
    templateName: normalizedFood.name,
    category: normalizedFood.category,
    foodIconId: normalizedFood.foodIconId,
    servings: normalizedFood.defaultServings,
    proteinG: normalizedFood.proteinG,
    carbsG: normalizedFood.carbsG,
    fatG: normalizedFood.fatG,
    kcal: normalizedFood.kcal,
  };
}

function normalizeKeywords(keywords = []) {
  if (!Array.isArray(keywords)) {
    return [];
  }

  return Array.from(
    new Set(
      keywords
        .map((keyword) => String(keyword || '').trim().toLowerCase())
        .filter(Boolean)
    )
  );
}

function getCuratedFoodSearchText(food = {}) {
  return [food.name, food.category, ...(food.keywords || [])]
    .map((value) => String(value || '').trim().toLowerCase())
    .filter(Boolean)
    .join(' ');
}

// FILE: /src/domain/curatedFoods.js
