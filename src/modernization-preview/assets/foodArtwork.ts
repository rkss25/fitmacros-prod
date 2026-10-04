import type { ImageSourcePropType } from 'react-native';

const PHOTO_ART_BY_ID: Record<string, ImageSourcePropType> = {
  'food-chicken': require('../../../public/food-photos/chicken-breast.webp'),
  'food-oats': require('../../../public/food-photos/oatmeal.webp'),
  'food-banana': require('../../../public/food-photos/banana.webp'),
  'food-avocado': require('../../../public/food-photos/avocado.webp'),
  'food-yogurt': require('../../../public/food-photos/greek-yogurt.webp'),
  'food-salmon': require('../../../public/food-photos/salmon.webp'),
  'food-protein-shake': require('../../../public/food-photos/protein-shake.webp'),
  'food-turkey-sandwich': require('../../../public/food-photos/turkey-sandwich.webp'),
  'food-rice-bowl': require('../../../public/food-photos/chicken-rice-bowl.webp'),
  'food-protein-yogurt': require('../../../public/food-photos/greek-yogurt.webp'),
  'food-mixed-greens': require('../../../public/food-photos/mixed-greens-salad.webp'),
  'food-chicken-thigh': require('../../../public/food-photos/chicken-breast.webp'),
  'food-chicken-shredded': require('../../../public/food-photos/chicken-breast.webp'),
  'food-chicken-tenderloin': require('../../../public/food-photos/chicken-breast.webp'),
  'food-ground-chicken': require('../../../public/food-photos/chicken-breast.webp'),
  'food-chicken-wings': require('../../../public/food-photos/chicken-breast.webp'),
  'food-egg': require('../../../public/food-photos/scrambled-eggs.webp'),
  'food-scrambled-eggs': require('../../../public/food-photos/scrambled-eggs.webp'),
  'food-apple': require('../../../public/food-photos/apple.webp'),
  'food-blueberries': require('../../../public/food-photos/blueberries.webp'),
  'food-steak': require('../../../public/food-photos/steak.webp'),
  'food-broccoli': require('../../../public/food-photos/broccoli.webp'),
  'food-shrimp': require('../../../public/food-photos/shrimp.webp'),
  'food-pasta-tomato': require('../../../public/food-photos/pasta-tomato-sauce.webp'),
  'food-brown-rice': require('../../../public/food-photos/brown-rice.webp'),
  'food-sweet-potato': require('../../../public/food-photos/sweet-potato.webp'),
  'food-tuna-salad': require('../../../public/food-photos/tuna-salad.webp'),
  'food-cottage-cheese-fruit': require('../../../public/food-photos/cottage-cheese-fruit.webp'),
};

const PHOTO_ART_BY_LABEL: Record<string, ImageSourcePropType> = {
  'chicken breast': require('../../../public/food-photos/chicken-breast.webp'),
  'oats': require('../../../public/food-photos/oatmeal.webp'),
  'oatmeal': require('../../../public/food-photos/oatmeal.webp'),
  'banana': require('../../../public/food-photos/banana.webp'),
  'avocado': require('../../../public/food-photos/avocado.webp'),
  'greek yogurt': require('../../../public/food-photos/greek-yogurt.webp'),
  'protein yogurt': require('../../../public/food-photos/greek-yogurt.webp'),
  'salmon': require('../../../public/food-photos/salmon.webp'),
  'protein shake': require('../../../public/food-photos/protein-shake.webp'),
  'scrambled eggs': require('../../../public/food-photos/scrambled-eggs.webp'),
  'mixed greens': require('../../../public/food-photos/mixed-greens-salad.webp'),
  'mixed green salad': require('../../../public/food-photos/mixed-greens-salad.webp'),
  'egg': require('../../../public/food-photos/scrambled-eggs.webp'),
  'egg (large)': require('../../../public/food-photos/scrambled-eggs.webp'),
  'chicken & rice bowl': require('../../../public/food-photos/chicken-rice-bowl.webp'),
  'chicken and rice bowl': require('../../../public/food-photos/chicken-rice-bowl.webp'),
  'turkey sandwich': require('../../../public/food-photos/turkey-sandwich.webp'),
  'apple': require('../../../public/food-photos/apple.webp'),
  'blueberries': require('../../../public/food-photos/blueberries.webp'),
  'grilled steak': require('../../../public/food-photos/steak.webp'),
  'steak': require('../../../public/food-photos/steak.webp'),
  'roasted broccoli': require('../../../public/food-photos/broccoli.webp'),
  'broccoli': require('../../../public/food-photos/broccoli.webp'),
  'grilled shrimp': require('../../../public/food-photos/shrimp.webp'),
  'shrimp': require('../../../public/food-photos/shrimp.webp'),
  'pasta with tomato sauce': require('../../../public/food-photos/pasta-tomato-sauce.webp'),
  'brown rice': require('../../../public/food-photos/brown-rice.webp'),
  'roasted sweet potato': require('../../../public/food-photos/sweet-potato.webp'),
  'sweet potato': require('../../../public/food-photos/sweet-potato.webp'),
  'tuna salad': require('../../../public/food-photos/tuna-salad.webp'),
  'cottage cheese with fruit': require('../../../public/food-photos/cottage-cheese-fruit.webp'),
};

const LEGACY_FOOD_ICON_ART: Record<string, ImageSourcePropType> = {
  'chicken thigh': require('../../../public/food-icons/fried-chicken.webp'),
  'chicken shredded': require('../../../public/food-icons/chicken-breast.webp'),
  'chicken tenderloin': require('../../../public/food-icons/chicken-breast.webp'),
  'ground chicken': require('../../../public/food-icons/meal-chicken-rice-broccoli.webp'),
  'ground chicken (93% lean)': require('../../../public/food-icons/meal-chicken-rice-broccoli.webp'),
  'chicken wings': require('../../../public/food-icons/fried-chicken.webp'),
  'egg': require('../../../public/food-icons/egg.webp'),
  'egg (large)': require('../../../public/food-icons/egg.webp'),
};

function normalizeFoodLabel(label: string) {
  return label.trim().toLowerCase();
}

export function resolvePreviewFoodArtwork(foodId: string | undefined, label: string): ImageSourcePropType | undefined {
  if (foodId && PHOTO_ART_BY_ID[foodId]) return PHOTO_ART_BY_ID[foodId];

  const normalized = normalizeFoodLabel(label);
  if (PHOTO_ART_BY_LABEL[normalized]) return PHOTO_ART_BY_LABEL[normalized];
  if (LEGACY_FOOD_ICON_ART[normalized]) return LEGACY_FOOD_ICON_ART[normalized];

  if (normalized.includes('chicken')) return PHOTO_ART_BY_LABEL['chicken breast'];
  if (normalized.includes('yogurt')) return PHOTO_ART_BY_LABEL['greek yogurt'];
  if (normalized.includes('oat')) return PHOTO_ART_BY_LABEL.oats;
  if (normalized.includes('salmon')) return PHOTO_ART_BY_LABEL.salmon;
  if (normalized.includes('banana')) return PHOTO_ART_BY_LABEL.banana;
  if (normalized.includes('avocado')) return PHOTO_ART_BY_LABEL.avocado;
  if (normalized.includes('egg')) return LEGACY_FOOD_ICON_ART.egg;
  if (normalized.includes('green') || normalized.includes('salad')) return PHOTO_ART_BY_LABEL['mixed greens'];

  return undefined;
}

export const previewAttachedFoodFallback = PHOTO_ART_BY_ID['food-rice-bowl'];
