import type { MealCategory, PreviewFoodLog, PreviewFoodTemplate } from '../state/types';
import { PREVIEW_REFERENCE_MEAL_HOUR } from './semanticFixtures';

export type PreviewFoodDiscoveryViewModel = Readonly<{
  preferredCategory: MealCategory;
  topPicks: ReadonlyArray<PreviewFoodTemplate>;
}>;

export function buildPreviewFoodDiscoveryViewModel({
  templates,
  logs,
  referenceHour = PREVIEW_REFERENCE_MEAL_HOUR,
}: {
  templates: readonly PreviewFoodTemplate[];
  logs: readonly PreviewFoodLog[];
  referenceHour?: number;
}): PreviewFoodDiscoveryViewModel {
  const preferredCategory = getPreviewMealCategoryForHour(referenceHour);

  return {
    preferredCategory,
    topPicks: buildPreviewTopPicks(templates, logs, preferredCategory),
  };
}

export function getPreviewMealCategoryForHour(hour: number): MealCategory {
  if (hour >= 5 && hour < 11) return 'Breakfast';
  if (hour >= 11 && hour < 15) return 'Lunch';
  if (hour >= 15 && hour < 18) return 'Snack';
  if (hour >= 18 && hour < 23) return 'Dinner';
  return 'Snack';
}

export function buildPreviewTopPicks(
  templates: readonly PreviewFoodTemplate[],
  logs: readonly PreviewFoodLog[],
  preferredCategory: MealCategory,
) {
  const historicalLogs = logs
    .filter((log) => !log.id.startsWith('preview-log-') && !log.id.startsWith('preview-history-log-'))
    .slice()
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));

  const recentRank = new Map<string, number>();
  const historicalCategories = new Map<string, Set<MealCategory>>();

  historicalLogs.forEach((log, index) => {
    if (!recentRank.has(log.templateId)) recentRank.set(log.templateId, index);

    const categories = historicalCategories.get(log.templateId) || new Set<MealCategory>();
    categories.add(log.category);
    historicalCategories.set(log.templateId, categories);
  });

  return templates
    .filter((item) => item.enabled || item.source === 'system')
    .map((item) => {
      const recentIndex = recentRank.get(item.id);
      const timeMatch = Boolean(
        historicalCategories.get(item.id)?.has(preferredCategory)
        || item.autoLogOccurrences.some((occurrence) => occurrence.category === preferredCategory),
      );
      const qualifies = item.favorite || item.source === 'recent' || recentIndex !== undefined || timeMatch;
      const score =
        (timeMatch ? 1200 : 0)
        + (item.favorite ? 900 : 0)
        + (item.source === 'recent' ? 450 : 0)
        + (recentIndex !== undefined ? Math.max(100, 500 - recentIndex * 40) : 0);

      return { item, qualifies, score };
    })
    .filter(({ qualifies }) => qualifies)
    .sort((a, b) => b.score - a.score || Date.parse(b.item.createdAt) - Date.parse(a.item.createdAt))
    .slice(0, 8)
    .map(({ item }) => item);
}
