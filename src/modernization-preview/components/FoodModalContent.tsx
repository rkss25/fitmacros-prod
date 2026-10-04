import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { MetricBox, MetricBoxRow } from './AppPatterns';
import { PreviewText } from './PreviewText';
import { FoodThumbnail } from './Records';

export type FoodNutritionValues = {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
};

export function FoodModalSummary({
  foodId,
  name,
  description,
  photoAttached = false,
  photoSize = 82,
  descriptionLines = 1,
  supportingText,
  topRight,
}: {
  foodId?: string;
  name: string;
  description?: string;
  photoAttached?: boolean;
  photoSize?: number;
  descriptionLines?: number;
  supportingText?: string;
  topRight?: ReactNode;
}) {
  return (
    <View style={styles.summary}>
      <FoodThumbnail foodId={foodId} label={name} size={photoSize} photoAttached={photoAttached} />
      <View style={styles.summaryCopy}>
        <View style={styles.summaryHeading}>
          <PreviewText variant="label" numberOfLines={1} style={styles.foodName}>{name}</PreviewText>
          {topRight ? <View style={styles.topRight}>{topRight}</View> : null}
        </View>
        {description ? (
          <PreviewText variant="caption" tone="muted" numberOfLines={descriptionLines} style={styles.description}>
            {description}
          </PreviewText>
        ) : null}
        {supportingText ? (
          <PreviewText variant="caption" tone="muted" numberOfLines={1} style={styles.supportingText}>
            {supportingText}
          </PreviewText>
        ) : null}
      </View>
    </View>
  );
}

export function FoodNutritionBoxes({ nutrition }: { nutrition: FoodNutritionValues }) {
  const theme = usePreviewTheme();
  return (
    <MetricBoxRow>
      <MetricBox value={nutrition.calories.toLocaleString()} unit="kcal" color={theme.metrics.calories} icon={<previewIcons.calories size={16} color={theme.metrics.calories} />} />
      <MetricBox value={String(nutrition.proteinG)} unit="g" color={theme.metrics.protein} icon={<previewIcons.protein size={16} color={theme.metrics.protein} />} />
      <MetricBox value={String(nutrition.carbsG)} unit="g" color={theme.metrics.carbs} icon={<previewIcons.carbs size={16} color={theme.metrics.carbs} />} />
      <MetricBox value={String(nutrition.fatG)} unit="g" color={theme.metrics.fats} icon={<previewIcons.fats size={16} color={theme.metrics.fats} />} />
    </MetricBoxRow>
  );
}

export function formatFoodServingQuantity(value = 1) {
  const safeValue = Number.isFinite(value) && value > 0 ? value : 1;
  const amount = Number.isInteger(safeValue) ? safeValue.toFixed(0) : safeValue.toFixed(2).replace(/0$/, '');
  return `${amount} ${safeValue === 1 ? 'serving' : 'servings'}`;
}

export function buildFoodFullDetails({
  name,
  description,
  perServing,
  servings = 1,
  nutrition,
}: {
  name: string;
  description?: string;
  perServing: string;
  servings?: number;
  nutrition: FoodNutritionValues;
}) {
  const identity = description?.trim() ? `${name.trim()} (${description.trim()})` : name.trim();
  return `${identity} was logged as ${formatFoodServingQuantity(servings)}, with ${perServing} per serving, providing ${nutrition.calories.toLocaleString()} kcal, ${nutrition.proteinG} g protein, ${nutrition.carbsG} g carbs, and ${nutrition.fatG} g fat.`;
}

const styles = StyleSheet.create({
  summary: { flexDirection: 'row', alignItems: 'center', gap: previewSpacing.sm },
  summaryCopy: { flex: 1, minWidth: 0, gap: 2 },
  summaryHeading: { flexDirection: 'row', alignItems: 'flex-start', gap: previewSpacing.xs },
  foodName: { flex: 1, minWidth: 0, fontSize: 16, lineHeight: 20, fontWeight: '700' },
  topRight: { flexShrink: 0, maxWidth: '48%', alignItems: 'flex-end' },
  description: { fontSize: 12, lineHeight: 15 },
  supportingText: { fontSize: 11, lineHeight: 14, paddingTop: 1 },
});
