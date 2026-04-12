import { BarChart2, TrendingUp, Zap } from 'lucide-react';

// ─── Catalog ──────────────────────────────────────────────────────────────────

export const HERO_WIDGET_IDS = Object.freeze({
  CALORIES: 'calories',
  MACRO_ADHERENCE: 'macro_adherence',
  CALORIE_HISTORY: 'calorie_history',
  MACRO_TREND: 'macro_trend',
});

export const MAX_HERO_WIDGETS = 4;
export const HERO_STORAGE_KEY = 'dashboard-hero-widgets';

export const HERO_WIDGET_CATALOG = Object.freeze([
  {
    id: HERO_WIDGET_IDS.CALORIES,
    label: 'Calories',
    description: 'Daily calorie progress with adherence score',
    icon: Zap,
    pinned: true,
  },
  {
    id: HERO_WIDGET_IDS.MACRO_ADHERENCE,
    label: 'Macro Adherence',
    description: 'How closely you hit each macro target today',
    icon: BarChart2,
    pinned: false,
  },
  {
    id: HERO_WIDGET_IDS.CALORIE_HISTORY,
    label: 'Calorie Trend',
    description: '7-day calorie trend against your recent target pace',
    icon: TrendingUp,
    pinned: false,
  },
  {
    id: HERO_WIDGET_IDS.MACRO_TREND,
    label: 'Macro Trend',
    description: '7-day macro contribution stacked over time',
    icon: BarChart2,
    pinned: false,
  },
]);

// Default: Calories only. Placeholder fills slot 2.
export const DEFAULT_ACTIVE_HERO_WIDGET_IDS = Object.freeze([
  HERO_WIDGET_IDS.CALORIES,
]);

const HERO_LOOKUP = new Map(
  HERO_WIDGET_CATALOG.map((w) => [w.id, w])
);

// ─── Sanitize ─────────────────────────────────────────────────────────────────

export function sanitizeActiveHeroWidgetIds(ids) {
  const rawIds = Array.isArray(ids) ? ids : [...DEFAULT_ACTIVE_HERO_WIDGET_IDS];
  const uniqueIds = [];

  // Calories is always first and always present
  uniqueIds.push(HERO_WIDGET_IDS.CALORIES);

  for (const id of rawIds) {
    if (id === HERO_WIDGET_IDS.CALORIES) continue;
    if (!HERO_LOOKUP.has(id)) continue;
    if (uniqueIds.includes(id)) continue;
    uniqueIds.push(id);
    if (uniqueIds.length >= MAX_HERO_WIDGETS) break;
  }

  return uniqueIds;
}

export function getHeroWidgetCatalog() {
  return HERO_WIDGET_CATALOG.map((w) => ({ ...w }));
}

export function getHeroWidgetById(id) {
  const w = HERO_LOOKUP.get(id);
  return w ? { ...w } : null;
}
