import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import type { PreviewFoodLog, PreviewFoodTemplate, PreviewWeightCheckIn } from '../state/types';
import { PreviewText } from './PreviewText';
import { FoodThumbnail, RecordRowShell } from './Records';

export function FoodEntryRow({
  food,
  logged,
  trailing,
  onPress,
  compact = false,
}: {
  food: PreviewFoodTemplate | PreviewFoodLog;
  logged?: PreviewFoodLog;
  trailing?: ReactNode;
  onPress?: () => void;
  compact?: boolean;
}) {
  const theme = usePreviewTheme();
  const template = 'serving' in food ? food : undefined;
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
      compact={compact}
      leading={<FoodThumbnail label={food.name} size={compact ? 42 : 46} />}
      title={food.name}
      detail={detail}
      onPress={onPress}
      metadata={loggedNutrition}
      trailing={trailing ?? (logged ? undefined : <PreviewText variant="label">{calories}</PreviewText>)}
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
    <View style={[styles.weightRow, { borderBottomColor: theme.colors.divider }]}>
      <View style={[styles.weightPrimary, { backgroundColor: theme.colors.surfaceSoft, borderColor: theme.colors.border }]}>
        <PreviewText variant="label" style={styles.weightValue}>{item.weightKg.toFixed(1)} kg</PreviewText>
      </View>
      <View style={styles.weightSupporting}>
        <PreviewText variant="caption" tone="muted" style={styles.weightDateTime}>{formatShortDate(item.timestamp)} · {formatTime(item.timestamp)}</PreviewText>
        <View style={styles.weightChangeRow}>
          <TrendIcon size={14} color={changeColor} />
          <PreviewText variant="caption" style={[styles.weightChange, { color: changeColor }]}>{changeLabel}</PreviewText>
        </View>
      </View>
      {trailing ? <View style={styles.weightTrailing}>{trailing}</View> : null}
    </View>
  );
}

export function DailyBreakdownRow({ date, foods, calories, macros, trailing }: { date: string; foods: number; calories: number; macros: string; trailing?: ReactNode }) {
  return (
    <RecordRowShell
      title={date}
      detail={`Logged ${foods} foods`}
      metadata={<PreviewText variant="caption" tone="muted" style={styles.dailyMeta}><PreviewText variant="caption" style={styles.bold}>{calories.toLocaleString()} kcal</PreviewText>  ·  {macros}</PreviewText>}
      trailing={trailing}
      compact
    />
  );
}

function formatTime(timestamp: string) {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
}

function formatDate(timestamp: string) {
  const date = new Date(timestamp);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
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
  weightRow: { minHeight: 64, width: '100%', borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: previewSpacing.sm },
  weightPrimary: { width: 82, height: 48, flexShrink: 0, borderWidth: 1, borderRadius: previewRadii.md, alignItems: 'center', justifyContent: 'center' },
  weightValue: { fontSize: 15, lineHeight: 19, fontWeight: '700' },
  weightSupporting: { flex: 1, minWidth: 0, alignItems: 'flex-start', justifyContent: 'center', gap: 4 },
  weightDateTime: { fontSize: 10.5, lineHeight: 14, textAlign: 'left' },
  weightChangeRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  weightChange: { fontSize: 11, lineHeight: 14, fontWeight: '700' },
  weightTrailing: { flexShrink: 0, alignItems: 'center', justifyContent: 'center' },
});
