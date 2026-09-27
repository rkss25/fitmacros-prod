import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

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
  const template = 'serving' in food ? food : undefined;
  const calories = food.calories;
  const detail = logged
    ? `${formatTime(logged.timestamp)}  ·  ${logged.category}  ·  ${calories} kcal`
    : `${template?.serving || '1 serving'}  ·  ${calories} kcal`;
  const source = template ? (template.source === 'system' ? 'System' : template.source === 'recent' ? 'Recent' : 'Template') : undefined;
  return (
    <RecordRowShell
      compact={compact}
      leading={<FoodThumbnail label={food.name} size={compact ? 37 : 40} />}
      title={food.name}
      detail={detail}
      onPress={onPress}
      metadata={(
        <PreviewText variant="caption" tone="muted" numberOfLines={1} style={styles.foodMeta}>
          {food.proteinG}g P  ·  {food.carbsG}g C  ·  {food.fatG}g F{source ? `  ·  ${source}` : ''}
        </PreviewText>
      )}
      trailing={trailing || <PreviewText variant="label">{calories}</PreviewText>}
    />
  );
}

export function WeightEntryRow({ item, trailing }: { item: PreviewWeightCheckIn; trailing?: ReactNode }) {
  const theme = usePreviewTheme();
  return (
    <RecordRowShell
      leading={<View style={[styles.weightDot, { backgroundColor: theme.accent.surface, borderColor: theme.accent.foreground }]}><View style={[styles.weightDotInner, { backgroundColor: theme.accent.foreground }]} /></View>}
      title={`${item.weightKg.toFixed(1)} kg`}
      detail={`${formatDate(item.timestamp)}  ·  ${formatTime(item.timestamp)}`}
      trailing={trailing}
      compact
    />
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

const styles = StyleSheet.create({
  weightDot: { width: 28, height: 28, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  weightDotInner: { width: 7, height: 7, borderRadius: 4 },
  bold: { fontWeight: '700' },
  foodMeta: { fontSize: 9.4, lineHeight: 12.5 },
  dailyMeta: { fontSize: 9.5, lineHeight: 13 },
});
