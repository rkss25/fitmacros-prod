import {
  Activity,
  Apple,
  Armchair,
  Beef,
  Bike,
  BookMarked,
  Box,
  Check,
  CheckCircle2,
  Circle,
  Clock3,
  Coffee,
  CookingPot,
  Droplet,
  Dumbbell,
  Flame,
  Footprints,
  Gauge,
  Mars,
  Minus,
  NotebookPen,
  Plus,
  Package,
  Repeat,
  Rocket,
  Sparkles,
  Search,
  Star,
  Target,
  TrendingDown,
  TrendingUp,
  Trophy,
  UserRoundCheck,
  Utensils,
  Venus,
  Wheat,
  X,
} from 'lucide-react';

export const appIcons = {
  actions: {
    add: Plus,
    check: Check,
    clear: X,
    quickAdd: NotebookPen,
    autoLog: Repeat,
    remove: Minus,
    search: Search,
  },
  meals: {
    breakfast: Coffee,
    lunch: Utensils,
    dinner: CookingPot,
    snack: Apple,
    fallback: Apple,
  },
  dashboard: {
    guidance: Sparkles,
  },
  quickLog: {
    recent: Clock3,
    favorites: Star,
    system: Package,
    templates: BookMarked,
  },
  onboarding: {
    gender: {
      male: Mars,
      female: Venus,
    },
    goals: {
      cut: TrendingDown,
      gain: TrendingUp,
      maintain: Circle,
    },
    activity: {
      sedentary: Armchair,
      light: Footprints,
      moderate: Dumbbell,
      active: Bike,
      very_active: Trophy,
    },
    welcome: {
      frame: CheckCircle2,
      highlights: {
        profile: UserRoundCheck,
        targets: Target,
        start: Rocket,
      },
    },
    plan: {
      bmr: Gauge,
      tdee: Activity,
      calories: Flame,
      protein: Beef,
      carbs: Wheat,
      fat: Droplet,
    },
  },
};

export const mealIconColorByCategory = {
  breakfast: 'var(--meal-icon-breakfast)',
  lunch: 'var(--meal-icon-lunch)',
  dinner: 'var(--meal-icon-dinner)',
  snack: 'var(--meal-icon-snack)',
};

export function getMealIconByCategory(category) {
  const normalizedCategory = String(category || '').trim().toLowerCase();
  return appIcons.meals[normalizedCategory] || appIcons.meals.fallback;
}

export function getMealIconColorByCategory(category) {
  const normalizedCategory = String(category || '').trim().toLowerCase();
  return mealIconColorByCategory[normalizedCategory] || 'var(--color-brand-accent)';
}
