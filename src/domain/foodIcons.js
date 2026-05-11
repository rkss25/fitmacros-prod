export const FOOD_ICON_FALLBACK_ID = '';

const FOOD_ICON_ALIASES = new Map([
  ['fish', 'grilled-fish'],
]);

export const FOOD_ICON_OPTIONS = [
  {
    id: 'chicken',
    label: 'Fried chicken',
    icon: '🍗',
    asset: '/food-icons/fried-chicken.webp',
    keywords: ['chicken', 'fried chicken', 'drumstick', 'protein', 'meat'],
  },
  {
    id: 'steak',
    label: 'Steak',
    icon: '🥩',
    asset: '/food-icons/steak.webp',
    keywords: ['steak', 'beef', 'protein', 'meat'],
  },
  {
    id: 'salad',
    label: 'Salad',
    icon: '🥗',
    asset: '/food-icons/salad.webp',
    keywords: ['salad', 'greens', 'vegetables'],
  },
  {
    id: 'rice-bowl',
    label: 'Rice bowl',
    icon: '🍚',
    asset: '/food-icons/rice-bowl.webp',
    keywords: ['rice', 'bowl', 'grain', 'meal'],
  },
  {
    id: 'grilled-fish',
    label: 'Grilled fish',
    icon: '🐟',
    asset: '/food-icons/grilled-fish.webp',
    keywords: ['fish', 'grilled fish', 'seafood', 'protein', 'salmon'],
  },
  {
    id: 'shrimp',
    label: 'Shrimp',
    icon: '🍤',
    asset: '/food-icons/shrimp.webp',
    keywords: ['shrimp', 'prawn', 'seafood', 'protein'],
  },
  {
    id: 'egg',
    label: 'Egg',
    icon: '🥚',
    asset: '/food-icons/egg.webp',
    keywords: ['egg', 'fried egg', 'breakfast', 'protein'],
  },
  {
    id: 'sushi',
    label: 'Sushi',
    icon: '🍣',
    asset: '/food-icons/sushi.webp',
    keywords: ['sushi', 'maki', 'nigiri', 'rice', 'fish'],
  },
  {
    id: 'burger',
    label: 'Burger',
    icon: '🍔',
    asset: '/food-icons/burger.webp',
    keywords: ['burger', 'cheeseburger', 'sandwich', 'beef'],
  },
  {
    id: 'pizza',
    label: 'Pizza',
    icon: '🍕',
    asset: '/food-icons/pizza.webp',
    keywords: ['pizza', 'slice', 'pepperoni'],
  },
  {
    id: 'sandwich',
    label: 'Sandwich',
    icon: '🥪',
    asset: '/food-icons/sandwich.webp',
    keywords: ['sandwich', 'club sandwich', 'bread', 'ham', 'cheese'],
  },
  {
    id: 'taco',
    label: 'Taco',
    icon: '🌮',
    asset: '/food-icons/taco.webp',
    keywords: ['taco', 'mexican', 'shell', 'beef', 'lettuce'],
  },
  {
    id: 'pasta',
    label: 'Pasta',
    icon: '🍝',
    asset: '/food-icons/pasta.webp',
    keywords: ['pasta', 'penne', 'tomato sauce', 'italian', 'bowl'],
  },
  {
    id: 'noodles',
    label: 'Noodles',
    icon: '🍜',
    asset: '/food-icons/noodles.webp',
    keywords: ['noodles', 'bowl', 'chopsticks', 'asian', 'ramen'],
  },
  {
    id: 'burrito',
    label: 'Burrito',
    icon: '🌯',
    asset: '/food-icons/burrito.webp',
    keywords: ['burrito', 'wrap', 'beans', 'rice', 'mexican'],
  },
  {
    id: 'hot-dog',
    label: 'Hot dog',
    icon: '🌭',
    asset: '/food-icons/hot-dog.webp',
    keywords: ['hot dog', 'sausage', 'bun', 'mustard'],
  },
  {
    id: 'chicken-breast',
    label: 'Chicken breast',
    icon: '🍗',
    asset: '/food-icons/chicken-breast.webp',
    keywords: ['chicken breast', 'grilled chicken', 'protein', 'meat'],
  },
  {
    id: 'salmon-fillet',
    label: 'Salmon fillet',
    icon: '🐟',
    asset: '/food-icons/salmon-fillet.webp',
    keywords: ['salmon', 'fillet', 'fish', 'seafood', 'protein'],
  },
  {
    id: 'meatballs',
    label: 'Meatballs',
    icon: '🍖',
    asset: '/food-icons/meatballs.webp',
    keywords: ['meatballs', 'meatball', 'tomato sauce', 'protein'],
  },
  {
    id: 'pork-chop',
    label: 'Pork chop',
    icon: '🥩',
    asset: '/food-icons/pork-chop.webp',
    keywords: ['pork chop', 'pork', 'grilled pork', 'protein', 'meat'],
  },
];

const FOOD_ICON_BY_ID = new Map(FOOD_ICON_OPTIONS.map((icon) => [icon.id, icon]));

export function normalizeFoodIconId(value) {
  const normalizedValue = String(value || '').trim().toLowerCase();
  const aliasedValue = FOOD_ICON_ALIASES.get(normalizedValue) || normalizedValue;
  return FOOD_ICON_BY_ID.has(aliasedValue) ? aliasedValue : FOOD_ICON_FALLBACK_ID;
}

export function getFoodIconById(value) {
  return FOOD_ICON_BY_ID.get(normalizeFoodIconId(value)) || null;
}

export function hasFoodIcon(value) {
  return Boolean(getFoodIconById(value));
}
