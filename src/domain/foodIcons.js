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
  {
    id: 'bacon',
    label: 'Bacon',
    icon: '🥓',
    asset: '/food-icons/bacon.webp',
    keywords: ['bacon', 'crispy bacon', 'pork', 'breakfast', 'meat'],
  },
  {
    id: 'sausage',
    label: 'Sausage',
    icon: '🌭',
    asset: '/food-icons/sausage.webp',
    keywords: ['sausage', 'grilled sausage', 'breakfast sausage', 'meat', 'protein'],
  },
  {
    id: 'omelet',
    label: 'Omelet',
    icon: '🍳',
    asset: '/food-icons/omelet.webp',
    keywords: ['omelet', 'omelette', 'egg', 'breakfast', 'cheese'],
  },
  {
    id: 'yogurt-bowl',
    label: 'Yogurt bowl',
    icon: '🥣',
    asset: '/food-icons/yogurt-bowl.webp',
    keywords: ['yogurt bowl', 'yoghurt', 'fruit', 'granola', 'breakfast'],
  },
  {
    id: 'cheese-wedge',
    label: 'Cheese wedge',
    icon: '🧀',
    asset: '/food-icons/cheese-wedge.webp',
    keywords: ['cheese', 'cheese wedge', 'dairy'],
  },
  {
    id: 'milk-carton',
    label: 'Milk carton',
    icon: '🥛',
    asset: '/food-icons/milk-carton.webp',
    keywords: ['milk', 'milk carton', 'dairy', 'drink'],
  },
  {
    id: 'cottage-cheese',
    label: 'Cottage cheese',
    icon: '🥣',
    asset: '/food-icons/cottage-cheese.webp',
    keywords: ['cottage cheese', 'dairy', 'protein', 'bowl'],
  },
  {
    id: 'pancakes',
    label: 'Pancakes',
    icon: '🥞',
    asset: '/food-icons/pancakes.webp',
    keywords: ['pancakes', 'breakfast', 'syrup', 'butter'],
  },
  {
    id: 'waffles',
    label: 'Waffles',
    icon: '🧇',
    asset: '/food-icons/waffles.webp',
    keywords: ['waffles', 'waffle', 'breakfast', 'syrup', 'butter'],
  },
  {
    id: 'oatmeal',
    label: 'Oatmeal',
    icon: '🥣',
    asset: '/food-icons/oatmeal.webp',
    keywords: ['oatmeal', 'porridge', 'oats', 'breakfast', 'bowl'],
  },
  {
    id: 'bread-loaf',
    label: 'Bread loaf',
    icon: '🍞',
    asset: '/food-icons/bread-loaf.webp',
    keywords: ['bread', 'bread loaf', 'loaf', 'bakery', 'carbs'],
  },
  {
    id: 'croissant',
    label: 'Croissant',
    icon: '🥐',
    asset: '/food-icons/croissant.webp',
    keywords: ['croissant', 'pastry', 'breakfast', 'bakery'],
  },
  {
    id: 'bagel',
    label: 'Bagel',
    icon: '🥯',
    asset: '/food-icons/bagel.webp',
    keywords: ['bagel', 'bread', 'breakfast', 'bakery'],
  },
  {
    id: 'toast',
    label: 'Toast',
    icon: '🍞',
    asset: '/food-icons/toast.webp',
    keywords: ['toast', 'bread', 'breakfast', 'carbs'],
  },
  {
    id: 'french-fries',
    label: 'French fries',
    icon: '🍟',
    asset: '/food-icons/french-fries.webp',
    keywords: ['french fries', 'fries', 'potato', 'fast food', 'side'],
  },
  {
    id: 'baked-potato',
    label: 'Baked potato',
    icon: '🥔',
    asset: '/food-icons/baked-potato.webp',
    keywords: ['baked potato', 'potato', 'butter', 'carbs'],
  },
  {
    id: 'sweet-potato',
    label: 'Sweet potato',
    icon: '🍠',
    asset: '/food-icons/sweet-potato.webp',
    keywords: ['sweet potato', 'yam', 'carbs', 'vegetable'],
  },
  {
    id: 'corn-on-the-cob',
    label: 'Corn on the cob',
    icon: '🌽',
    asset: '/food-icons/corn-on-the-cob.webp',
    keywords: ['corn', 'corn on the cob', 'cob', 'vegetable', 'carbs'],
  },
  {
    id: 'tortilla-wrap',
    label: 'Tortilla wrap',
    icon: '🌯',
    asset: '/food-icons/tortilla-wrap.webp',
    keywords: ['tortilla wrap', 'wrap', 'tortilla', 'sandwich', 'meal'],
  },
  {
    id: 'dumplings',
    label: 'Dumplings',
    icon: '🥟',
    asset: '/food-icons/dumplings.webp',
    keywords: ['dumplings', 'dumpling', 'bao', 'dim sum', 'asian'],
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
