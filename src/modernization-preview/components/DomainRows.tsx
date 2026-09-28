import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import type { PreviewFoodLog, PreviewFoodTemplate, PreviewWeightCheckIn } from '../state/types';
import { PreviewText } from './PreviewText';
import { FoodThumbnail, RecordRowShell, RecordVisualSlot, WeightThumbnail } from './Records';

export function FoodEntryRow({
  food,
  logged,
  trailing,
  onPress,
  supportingContent,
}: {
  food: PreviewFoodTemplate | PreviewFoodLog;
  logged?: PreviewFoodLog;
  trailing?: ReactNode;
  onPress?: () => void;
  supportingContent?: ReactNode;
}) {
  const theme = usePreviewTheme();
  const template = 'source' in food ? food : undefined;
  const calories = food.calories;
  const detail = logged
    ? `${formatTime(logged.timestamp)}  ·  ${logged.category}`
    : `${template?.serving || '1 serving'}  ·  ${calories} kcal`;
  const source = template ? (template.source === 'system' ? 'System' : template.source === 'recent' ? 'Recent' : 'Template') : undefined;
  const loggedNutrition = logged ? (
    <View style={styles.nutritionMetaRow}>
      <PreviewText variant="caption" style={[styles.nutritionMeta, { color: theme.metrics.calories }]}>{calories} kcal</PreviewText>
      <PreviewText variant="caption" style={[styles.nutritionMeta, { color: theme.metrics.protein }]}>{food.proteinG}g P</PreviewText>
      <PreviewText variant="caption" style={[styles.nutritionMeta, { color: theme.metrics.carbs }]}>{food.carbsG}g C</PreviewText>
      <PreviewText variant="caption" style={[styles.nutritionMeta, { color: theme.metrics.fats }]}>{food.fatG}g F</PreviewText>
    </View>
  ) : (
    <PreviewText variant="caption" tone="muted" numberOfLines={1} style={styles.foodMeta}>
      {food.proteinG}g P  ·  {food.carbsG}g C  ·  {food.fatG}g F{source ? `  ·  ${source}` : ''}
    </PreviewText>
  );

  return (
    <RecordRowShell
      leading={<FoodThumbnail label={food.name} size={46} placeholder={Boolean(logged) && !food.photoAttached} photoAttached={food.photoAttached} />}
      title={food.name}
      detail={detail}
      onPress={onPress}
      metadata={<>{loggedNutrition}{supportingContent}</>}
      trailing={trailing ?? (logged ? undefined : <PreviewText variant="label">{calories}</PreviewText>)}
      card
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

export function DailyBreakdownRow({ date, foods, calories, macros, trailing }: { date: string; foods: number; calories: number; macros: string; trailing?: ReactNode }) {
  const theme = usePreviewTheme();
  return (
    <RecordRowShell
      leading={<RecordVisualSlot label="Logged date"><previewIcons.calendar size={20} color={theme.colors.neutralIcon} /></RecordVisualSlot>}
      title={date}
      detail={`Logged ${foods} foods`}
      metadata={<PreviewText variant="caption" tone="muted" style={styles.dailyMeta}><PreviewText variant="caption" style={styles.bold}>{calories.toLocaleString()} kcal</PreviewText>  ·  {macros}</PreviewText>}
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
  bold: { fontWeight: '700' },
  foodMeta: { fontSize: 10.5, lineHeight: 14 },
  nutritionMetaRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, paddingTop: 1 },
  nutritionMeta: { fontSize: 10.5, lineHeight: 14, fontWeight: '700' },
  dailyMeta: { fontSize: 10.5, lineHeight: 14 },
  weightChangeRow: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingTop: 1 },
  weightChange: { fontSize: 10.5, lineHeight: 14, fontWeight: '700' },
});
