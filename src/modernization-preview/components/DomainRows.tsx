import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { previewIcons } from '../foundation/icons';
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
  supportingContent,
  appearance = 'default',
}: {
  food: PreviewFoodTemplate | PreviewFoodLog;
  logged?: PreviewFoodLog;
  trailing?: ReactNode;
  onPress?: () => void;
  supportingContent?: ReactNode;
  appearance?: 'default' | 'glass';
}) {
  const template = 'source' in food ? food : undefined;
  const serving = food.serving || '1 serving';
  const detail = appearance === 'glass'
    ? `${serving}  ·  ${food.calories.toLocaleString()} kcal`
    : logged
      ? `${formatTime(logged.timestamp)}  ·  ${logged.category}`
      : serving;
  const source = template ? (template.source === 'system' ? 'System' : template.source === 'recent' ? 'Recent' : 'Template') : undefined;

  return (
    <RecordRowShell
      leading={<FoodThumbnail label={food.name} size={appearance === 'glass' ? 42 : 46} circular={appearance === 'glass'} placeholder={Boolean(logged) && !food.photoAttached} photoAttached={food.photoAttached} />}
      title={food.name}
      detail={detail}
      onPress={onPress}
      metadata={(
        <>
          {appearance === 'glass' && logged ? (
            <PreviewText variant="caption" tone="muted" numberOfLines={1} style={styles.foodMeta}>{formatTime(logged.timestamp)}  ·  {logged.category}</PreviewText>
          ) : appearance === 'default' ? (
            <InlineNutritionMetrics calories={food.calories} proteinG={food.proteinG} carbsG={food.carbsG} fatG={food.fatG} />
          ) : null}
          {source && !logged ? <PreviewText variant="caption" tone="muted" numberOfLines={1} style={styles.foodMeta}>{source}</PreviewText> : null}
          {supportingContent}
        </>
      )}
      trailing={trailing}
      card
      appearance={appearance}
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
      card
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
      card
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
  foodMeta: { fontSize: 10.5, lineHeight: 14, paddingTop: 1 },
  nutritionMetaRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 8, rowGap: 2, paddingTop: 1 },
  nutritionMeta: { fontSize: 10.5, lineHeight: 14, fontWeight: '700' },
  weightChangeRow: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingTop: 1 },
  weightChange: { fontSize: 10.5, lineHeight: 14, fontWeight: '700' },
});
