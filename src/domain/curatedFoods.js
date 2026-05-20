import { normalizeFoodIconId } from './foodIcons';
import { normalizeTemplateInput } from './templates';

const CURATED_FOOD_RECORDS = [
  {
    id: 'curated-oatmeal-bowl',
    name: 'Oatmeal Bowl',
    category: 'breakfast',
    foodIconId: 'oatmeal',
    defaultServings: 1,
    proteinG: 6,
    carbsG: 27,
    fatG: 3,
    kcal: 150,
    keywords: ['oats', 'porridge', 'breakfast', 'bowl'],
  },
  {
    id: 'curated-boiled-eggs',
    name: 'Boiled Eggs',
    category: 'breakfast',
    foodIconId: 'egg',
    defaultServings: 1,
    proteinG: 12,
    carbsG: 1,
    fatG: 10,
    kcal: 140,
    keywords: ['egg', 'eggs', 'breakfast', 'protein'],
  },
  {
    id: 'curated-yogurt-bowl',
    name: 'Yogurt Bowl',
    category: 'breakfast',
    foodIconId: 'yogurt-bowl',
    defaultServings: 1,
    proteinG: 17,
    carbsG: 20,
    fatG: 4,
    kcal: 180,
    keywords: ['greek yogurt', 'yoghurt', 'granola', 'breakfast'],
  },
  {
    id: 'curated-peanut-butter-toast',
    name: 'Peanut Butter Toast',
    category: 'breakfast',
    foodIconId: 'peanut-butter',
    defaultServings: 1,
    proteinG: 10,
    carbsG: 28,
    fatG: 16,
    kcal: 300,
    keywords: ['toast', 'peanut butter', 'bread', 'breakfast'],
  },
  {
    id: 'curated-chicken-rice',
    name: 'Chicken & Rice',
    category: 'lunch',
    foodIconId: 'chicken-breast',
    defaultServings: 1,
    proteinG: 35,
    carbsG: 45,
    fatG: 6,
    kcal: 380,
    keywords: ['chicken breast', 'rice', 'meal prep', 'protein'],
  },
  {
    id: 'curated-salmon-brown-rice',
    name: 'Salmon & Brown Rice',
    category: 'lunch',
    foodIconId: 'salmon-fillet',
    defaultServings: 1,
    proteinG: 30,
    carbsG: 40,
    fatG: 14,
    kcal: 430,
    keywords: ['salmon', 'fish', 'brown rice', 'lunch'],
  },
  {
    id: 'curated-tuna-sandwich',
    name: 'Tuna Sandwich',
    category: 'lunch',
    foodIconId: 'sandwich',
    defaultServings: 1,
    proteinG: 25,
    carbsG: 35,
    fatG: 10,
    kcal: 330,
    keywords: ['tuna', 'sandwich', 'bread', 'lunch'],
  },
  {
    id: 'curated-shawarma-plate',
    name: 'Shawarma Plate',
    category: 'lunch',
    foodIconId: 'shawarma-plate',
    defaultServings: 1,
    proteinG: 32,
    carbsG: 55,
    fatG: 18,
    kcal: 510,
    keywords: ['shawarma', 'plate', 'middle eastern', 'rice'],
  },
  {
    id: 'curated-lentil-bowl',
    name: 'Lentil Bowl',
    category: 'lunch',
    foodIconId: 'lentils',
    defaultServings: 1,
    proteinG: 18,
    carbsG: 40,
    fatG: 5,
    kcal: 280,
    keywords: ['lentils', 'dal', 'plant protein', 'bowl'],
  },
  {
    id: 'curated-salad-dressing',
    name: 'Salad with Dressing',
    category: 'lunch',
    foodIconId: 'salad-dressing',
    defaultServings: 1,
    proteinG: 5,
    carbsG: 15,
    fatG: 14,
    kcal: 210,
    keywords: ['salad', 'dressing', 'greens', 'lunch'],
  },
  {
    id: 'curated-steak-potato',
    name: 'Steak & Potato',
    category: 'dinner',
    foodIconId: 'steak',
    defaultServings: 1,
    proteinG: 35,
    carbsG: 35,
    fatG: 18,
    kcal: 460,
    keywords: ['steak', 'potato', 'beef', 'dinner'],
  },
  {
    id: 'curated-fish-salad',
    name: 'Grilled Fish & Salad',
    category: 'dinner',
    foodIconId: 'grilled-fish',
    defaultServings: 1,
    proteinG: 30,
    carbsG: 10,
    fatG: 8,
    kcal: 230,
    keywords: ['fish', 'salad', 'seafood', 'dinner'],
  },
  {
    id: 'curated-tofu-stir-fry',
    name: 'Tofu Stir Fry',
    category: 'dinner',
    foodIconId: 'stir-fry',
    defaultServings: 1,
    proteinG: 22,
    carbsG: 25,
    fatG: 12,
    kcal: 290,
    keywords: ['tofu', 'stir fry', 'vegetarian', 'dinner'],
  },
  {
    id: 'curated-pasta-bowl',
    name: 'Pasta Bowl',
    category: 'dinner',
    foodIconId: 'pasta',
    defaultServings: 1,
    proteinG: 14,
    carbsG: 60,
    fatG: 12,
    kcal: 410,
    keywords: ['pasta', 'noodles', 'italian', 'dinner'],
  },
  {
    id: 'curated-rice-bowl',
    name: 'Rice Bowl',
    category: 'dinner',
    foodIconId: 'rice-bowl',
    defaultServings: 1,
    proteinG: 4,
    carbsG: 45,
    fatG: 0.5,
    kcal: 205,
    keywords: ['rice', 'white rice', 'bowl', 'side'],
  },
  {
    id: 'curated-banana',
    name: 'Banana',
    category: 'snack',
    foodIconId: 'banana',
    defaultServings: 1,
    proteinG: 1,
    carbsG: 27,
    fatG: 0,
    kcal: 105,
    keywords: ['banana', 'fruit', 'snack'],
  },
  {
    id: 'curated-apple',
    name: 'Apple',
    category: 'snack',
    foodIconId: 'apple',
    defaultServings: 1,
    proteinG: 0,
    carbsG: 25,
    fatG: 0,
    kcal: 95,
    keywords: ['apple', 'fruit', 'snack'],
  },
  {
    id: 'curated-almonds',
    name: 'Almonds',
    category: 'snack',
    foodIconId: 'almonds',
    defaultServings: 1,
    proteinG: 6,
    carbsG: 6,
    fatG: 14,
    kcal: 165,
    keywords: ['almonds', 'nuts', 'snack', 'healthy fat'],
  },
  {
    id: 'curated-protein-shake',
    name: 'Protein Shake',
    category: 'snack',
    foodIconId: 'protein-shake',
    defaultServings: 1,
    proteinG: 25,
    carbsG: 4,
    fatG: 2,
    kcal: 140,
    keywords: ['protein shake', 'whey', 'drink', 'snack'],
  },
  {
    id: 'curated-cottage-cheese',
    name: 'Cottage Cheese',
    category: 'snack',
    foodIconId: 'cottage-cheese',
    defaultServings: 1,
    proteinG: 24,
    carbsG: 8,
    fatG: 5,
    kcal: 180,
    keywords: ['cottage cheese', 'dairy', 'protein', 'snack'],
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
