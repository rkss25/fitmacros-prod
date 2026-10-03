import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import type { PreviewFoodTemplate, PreviewQuickLogActionState } from '../state/types';
import { CircularActionButton } from './Button';
import { InlineNutritionMetrics } from './DomainRows';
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
    <View style={styles.section}>
      <PreviewText variant="section" style={styles.title}>{title}</PreviewText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.carousel}
        decelerationRate="fast"
        snapToInterval={152}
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
    </View>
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
    <PreviewSurface variant="primary" style={styles.card}>
      <FoodThumbnail label={food.name} size={124} photoAttached={food.photoAttached} />
      <View style={styles.copy}>
        <PreviewText variant="label" numberOfLines={2} style={styles.foodName}>{food.name}</PreviewText>
        <PreviewText variant="caption" tone="muted" numberOfLines={1} style={styles.serving}>{food.serving}</PreviewText>
        <View style={styles.metaRow}>
          <View style={styles.metrics}>
            <InlineNutritionMetrics
              calories={food.calories}
              proteinG={food.proteinG}
              carbsG={food.carbsG}
              fatG={food.fatG}
            />
          </View>
          <FoodLogActionButton food={food} actionState={actionState} onPress={onLog} size={32} />
        </View>
      </View>
      {food.favorite ? (
        <View style={[styles.favoriteBadge, { backgroundColor: theme.colors.surfaceRaised }]}>
          <previewIcons.favorite size={13} color={theme.accent.foreground} />
        </View>
      ) : null}
    </PreviewSurface>
  );
}

const styles = StyleSheet.create({
  section: { gap: previewSpacing.xs },
  title: { paddingHorizontal: 2 },
  carousel: { gap: 10, paddingRight: previewSpacing.md, paddingBottom: 2 },
  card: { width: 142, padding: 8, gap: 7, overflow: 'hidden' },
  copy: { gap: 1 },
  foodName: { fontSize: 13.5, lineHeight: 17, minHeight: 18 },
  serving: { fontSize: 10.5, lineHeight: 14 },
  metaRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, paddingTop: 2 },
  metrics: { flex: 1, minWidth: 0 },
  favoriteBadge: {
    position: 'absolute',
    right: 8,
    top: 8,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
