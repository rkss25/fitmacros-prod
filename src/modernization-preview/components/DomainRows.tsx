import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { previewTextPresets } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import type { PreviewFoodLog, PreviewFoodTemplate, PreviewWeightCheckIn } from '../state/types';
import { PreviewText } from './PreviewText';
import { FoodThumbnail, RecordRowShell, RecordVisualSlot, WeightThumbnail } from './Records';

export function InlineNutritionMetrics({
  calories,
  proteinG,
  carbsG,
  fatG,
  style,
}: {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  style?: StyleProp<ViewStyle>;
}) {
  const theme = usePreviewTheme();
  return (
    <View
      accessibilityLabel={`${calories.toLocaleString()} calories, ${proteinG} grams protein, ${carbsG} grams carbohydrates, ${fatG} grams fat`}
      style={[styles.nutritionMetaRow, style]}
    >
      <PreviewText variant="caption" style={[styles.nutritionMeta, { color: theme.metrics.calories }]}>{calories.toLocaleString()} kcal</PreviewText>
      <PreviewText variant="caption" style={[styles.nutritionMeta, { color: theme.metrics.protein }]}>{proteinG}g P</PreviewText>
      <PreviewText variant="caption" style={[styles.nutritionMeta, { color: theme.metrics.carbs }]}>{carbsG}g C</PreviewText>
      <PreviewText variant="caption" style={[styles.nutritionMeta, { color: theme.metrics.fats }]}>{fatG}g F</PreviewText>
    </View>
  );
}

export function FoodEntryRow({
  food,
  logged,
  trailing,
  onPress,
  onOpenDetails,
  supportingContent,
  compact = true,
  showSource = true,
}: {
  food: PreviewFoodTemplate | PreviewFoodLog;
  logged?: PreviewFoodLog;
  trailing?: ReactNode;
  onPress?: () => void;
  onOpenDetails?: () => void;
  supportingContent?: ReactNode;
  compact?: boolean;
  showSource?: boolean;
}) {
  const template = 'source' in food ? food : undefined;
  const detail = logged
    ? `${formatTime(logged.timestamp)}  ·  ${logged.category}`
    : template?.serving || '1 serving';
  const source = template ? (template.source === 'system' ? 'System' : template.source === 'recent' ? 'Recent' : 'Template') : undefined;
  const artworkFoodId = 'templateId' in food ? food.templateId : food.id;

  return (
    <RecordRowShell
      leading={<FoodThumbnail foodId={artworkFoodId} label={food.name} size={46} photoAttached={food.photoAttached} imageUri={food.photoUri} photoKind={food.photoKind} barcode={food.barcode} />}
      title={food.name}
      detail={detail}
      onPress={onPress}
      leadingOnPress={onOpenDetails}
      titleOnPress={onOpenDetails}
      leadingActionLabel={onOpenDetails ? `View details for ${food.name}` : undefined}
      titleActionLabel={onOpenDetails ? `View details for ${food.name}` : undefined}
      metadata={(
        <>
          <InlineNutritionMetrics calories={food.calories} proteinG={food.proteinG} carbsG={food.carbsG} fatG={food.fatG} />
          {showSource && source && !logged ? <PreviewText variant="caption" tone="muted" numberOfLines={1} style={styles.foodMeta}>{source}</PreviewText> : null}
          {supportingContent}
        </>
      )}
      trailing={trailing}
      compact={compact}
    />
  );
}

export function WeightEntryRow({ item, previousWeightKg, trailing }: { item: PreviewWeightCheckIn; previousWeightKg?: number; trailing?: ReactNode }) {
  const theme = usePreviewTheme();
  const delta = typeof previousWeightKg === 'number' ? item.weightKg - previousWeightKg : 0;
  const direction = delta > 0.01 ? 'up' : delta < -0.01 ? 'down' : 'neutral';
  const TrendIcon = direction === 'up' ? previewIcons.trendUp : direction === 'down' ? previewIcons.trendDown : previewIcons.trendNeutral;
  const changeColor = direction === 'up' ? theme.status.error : direction === 'down' ? theme.status.success : theme.colors.textMuted;
  const changeLabel = `${delta > 0.01 ? '+' : delta < -0.01 ? '−' : ''}${Math.abs(delta).toFixed(1)} kg`;

  return (
    <RecordRowShell
      leading={<WeightThumbnail size={46} hasPhoto={Boolean(item.photoAttached)} />}
      title={`${item.weightKg.toFixed(1)} kg`}
      detail={`${formatShortDate(item.timestamp)}  ·  ${formatTime(item.timestamp)}`}
      metadata={(
        <View style={styles.weightChangeRow}>
          <TrendIcon size={13} color={changeColor} />
          <PreviewText variant="caption" style={[styles.weightChange, { color: changeColor }]}>{changeLabel}</PreviewText>
        </View>
      )}
      trailing={trailing}
    />
  );
}

export function DailyBreakdownRow({
  date,
  foods,
  calories,
  proteinG,
  carbsG,
  fatG,
  trailing,
}: {
  date: string;
  foods: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  trailing?: ReactNode;
}) {
  const theme = usePreviewTheme();
  return (
    <RecordRowShell
      leading={<RecordVisualSlot label="Logged date"><previewIcons.calendar size={20} color={theme.colors.neutralIcon} /></RecordVisualSlot>}
      title={date}
      detail={`Logged ${foods} foods`}
      metadata={<InlineNutritionMetrics calories={calories} proteinG={proteinG} carbsG={carbsG} fatG={fatG} />}
      trailing={trailing}
    />
  );
}

function formatTime(timestamp: string) {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
}

function formatShortDate(timestamp: string) {
  const date = new Date(timestamp);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

const styles = StyleSheet.create({
  foodMeta: { ...previewTextPresets.fine, paddingTop: 1 },
  nutritionMetaRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 8, rowGap: 2, paddingTop: 1 },
  nutritionMeta: { ...previewTextPresets.fine, fontWeight: '700' },
  weightChangeRow: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingTop: 1 },
  weightChange: { ...previewTextPresets.fine, fontWeight: '700' },
});
