import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import type { PreviewFoodTemplate, PreviewQuickLogActionState } from '../state/types';
import { InsetSurface } from './AppPatterns';
import { CircularActionButton } from './Button';
import { PreviewSurface } from './PreviewSurface';
import { PreviewText } from './PreviewText';
import { FoodThumbnail } from './Records';

export function FoodLogActionButton({
  food,
  actionState,
  onPress,
  size = 30,
}: {
  food: PreviewFoodTemplate;
  actionState?: PreviewQuickLogActionState;
  onPress: () => void;
  size?: number;
}) {
  const Add = previewIcons.add;
  const Check = previewIcons.check;
  const status = actionState?.templateId === food.id ? actionState.status : null;

  if (status === 'loading') {
    return (
      <CircularActionButton
        label={`Logging ${food.name}`}
        disabled
        tone="accent"
        size={size}
        icon={<ActivityIndicator size="small" color="#FFFFFF" />}
      />
    );
  }

  if (status === 'success') {
    return (
      <CircularActionButton
        label={`${food.name} logged`}
        disabled
        tone="positive"
        size={size}
        icon={<Check size={Math.max(16, Math.round(size * 0.56))} color="#FFFFFF" />}
      />
    );
  }

  return (
    <CircularActionButton
      label={`Log ${food.name}`}
      tone="accent"
      size={size}
      onPress={onPress}
      icon={<Add size={Math.max(16, Math.round(size * 0.56))} color="#FFFFFF" />}
    />
  );
}

export function FoodShelfCarousel({
  title = 'Top Picks',
  items,
  actionState,
  onLog,
}: {
  title?: string;
  items: readonly PreviewFoodTemplate[];
  actionState?: PreviewQuickLogActionState;
  onLog: (food: PreviewFoodTemplate) => void;
}) {
  if (!items.length) return null;

  return (
    <PreviewSurface variant="primary" style={styles.section}>
      <PreviewText variant="section" style={styles.title}>{title}</PreviewText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.carousel}
        decelerationRate="fast"
        snapToInterval={120}
        snapToAlignment="start"
      >
        {items.map((food) => (
          <FoodShelfCard
            key={food.id}
            food={food}
            actionState={actionState}
            onLog={() => onLog(food)}
          />
        ))}
      </ScrollView>
    </PreviewSurface>
  );
}

export function FoodShelfCard({
  food,
  actionState,
  onLog,
}: {
  food: PreviewFoodTemplate;
  actionState?: PreviewQuickLogActionState;
  onLog: () => void;
}) {
  const theme = usePreviewTheme();

  return (
    <InsetSurface tone="bright" style={styles.card}>
      <FoodThumbnail label={food.name} size={92} photoAttached={food.photoAttached} />
      <View style={styles.cardFooter}>
        <PreviewText variant="caption" numberOfLines={1} style={[styles.calories, { color: theme.metrics.calories }]}>
          {food.calories.toLocaleString()} kcal
        </PreviewText>
        <FoodLogActionButton food={food} actionState={actionState} onPress={onLog} size={30} />
      </View>
    </InsetSurface>
  );
}

const styles = StyleSheet.create({
  section: {
    width: '100%',
    paddingHorizontal: previewSpacing.sm,
    paddingTop: previewSpacing.sm,
    paddingBottom: previewSpacing.sm,
    gap: previewSpacing.xs,
    overflow: 'hidden',
  },
  title: { fontSize: 16, lineHeight: 20 },
  carousel: { gap: previewSpacing.xs, paddingRight: previewSpacing.sm, paddingBottom: 1 },
  card: {
    width: 112,
    minHeight: 134,
    padding: previewSpacing.xs,
    gap: 6,
  },
  cardFooter: { minHeight: 30, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 4 },
  calories: { flex: 1, minWidth: 0, fontSize: 10.5, lineHeight: 13, fontWeight: '700' },
});
