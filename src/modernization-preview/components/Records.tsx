import { useEffect, useState, type ReactNode } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOutUp, LinearTransition } from 'react-native-reanimated';

import { previewIcons } from '../foundation/icons';
import { previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { PreviewText } from './PreviewText';

const FOOD_ART: Record<string, number> = {
  'chicken breast': require('../../../public/food-icons/chicken-breast.webp'),
  'chicken thigh': require('../../../public/food-icons/fried-chicken.webp'),
  'chicken shredded': require('../../../public/food-icons/chicken-breast.webp'),
  'chicken tenderloin': require('../../../public/food-icons/chicken-breast.webp'),
  'ground chicken': require('../../../public/food-icons/meal-chicken-rice-broccoli.webp'),
  'ground chicken (93% lean)': require('../../../public/food-icons/meal-chicken-rice-broccoli.webp'),
  'chicken wings': require('../../../public/food-icons/fried-chicken.webp'),
  'oats': require('../../../public/food-icons/oatmeal.webp'),
  'banana': require('../../../public/food-icons/banana.webp'),
  'avocado': require('../../../public/food-icons/avocado.webp'),
  'greek yogurt': require('../../../public/food-icons/yogurt-bowl.webp'),
  'protein yogurt': require('../../../public/food-icons/yogurt-bowl.webp'),
  'salmon': require('../../../public/food-icons/salmon-fillet.webp'),
  'protein shake': require('../../../public/food-icons/protein-shake.webp'),
  'chicken & rice bowl': require('../../../public/food-icons/meal-chicken-rice-broccoli.webp'),
  'turkey sandwich': require('../../../public/food-icons/sandwich.webp'),
  'egg': require('../../../public/food-icons/egg.webp'),
  'egg (large)': require('../../../public/food-icons/egg.webp'),
  'mixed greens': require('../../../public/food-icons/salad.webp'),
};

function resolveFoodArt(label: string) {
  const normalized = label.trim().toLowerCase();
  if (FOOD_ART[normalized]) return FOOD_ART[normalized];
  if (normalized.includes('chicken')) return FOOD_ART['chicken breast'];
  if (normalized.includes('yogurt')) return FOOD_ART['greek yogurt'];
  if (normalized.includes('oat')) return FOOD_ART.oats;
  if (normalized.includes('salmon')) return FOOD_ART.salmon;
  if (normalized.includes('banana')) return FOOD_ART.banana;
  if (normalized.includes('avocado')) return FOOD_ART.avocado;
  if (normalized.includes('egg')) return FOOD_ART.egg;
  if (normalized.includes('green') || normalized.includes('salad')) return FOOD_ART['mixed greens'];
  return undefined;
}

export function RecordRowShell({
  leading,
  title,
  detail,
  metadata,
  trailing,
  onPress,
  accessibilityLabel,
  compact = false,
  card = false,
}: {
  leading?: ReactNode;
  title: string;
  detail?: ReactNode;
  metadata?: ReactNode;
  trailing?: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  compact?: boolean;
  card?: boolean;
}) {
  const theme = usePreviewTheme();
  const Content = (
    <Animated.View
      entering={FadeInDown.duration(170)}
      exiting={FadeOutUp.duration(140)}
      layout={LinearTransition.duration(190)}
      style={[
        styles.row,
        compact && styles.compactRow,
        card ? styles.cardRow : styles.plainRow,
        card ? { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border } : { borderBottomColor: theme.colors.divider },
      ]}
    >
      {leading ? <View style={styles.leading}>{leading}</View> : null}
      <View style={styles.copy}>
        <PreviewText variant="label" numberOfLines={1} style={styles.rowTitle}>{title}</PreviewText>
        {detail ? (typeof detail === 'string' ? <PreviewText variant="caption" tone="muted" numberOfLines={1} style={styles.rowDetail}>{detail}</PreviewText> : detail) : null}
        {metadata}
      </View>
      {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
    </Animated.View>
  );

  if (!onPress) return Content;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      onPress={onPress}
      style={({ pressed }) => [pressed && { transform: [{ scale: 0.992 }], opacity: 0.86 }]}
    >
      {Content}
    </Pressable>
  );
}

export function RecordList<T>({
  items,
  renderItem,
  keyExtractor,
  emptyText,
  resetKey,
  pageSize = 5,
}: {
  items: readonly T[];
  renderItem: (item: T, index: number) => ReactNode;
  keyExtractor: (item: T) => string;
  emptyText: string;
  resetKey?: string;
  pageSize?: number;
}) {
  const theme = usePreviewTheme();
  const [visibleCount, setVisibleCount] = useState(pageSize);

  useEffect(() => setVisibleCount(pageSize), [pageSize, resetKey]);

  if (!items.length) return <PreviewText variant="detail" tone="muted">{emptyText}</PreviewText>;

  const visible = items.slice(0, visibleCount);
  return (
    <View style={styles.listStack}>
      {visible.map((item, index) => (
        <Animated.View key={keyExtractor(item)} entering={FadeInDown.duration(170)} exiting={FadeOutUp.duration(140)} layout={LinearTransition.duration(190)}>
          {renderItem(item, index)}
        </Animated.View>
      ))}
      {visibleCount < items.length ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Load more records"
          onPress={() => setVisibleCount((count) => Math.min(count + pageSize, items.length))}
          style={({ pressed }) => [styles.loadMore, { backgroundColor: pressed ? theme.colors.surfaceSoft : 'transparent' }]}
        >
          <PreviewText variant="caption" tone="accent" style={styles.loadMoreText}>Load more</PreviewText>
        </Pressable>
      ) : null}
    </View>
  );
}

export function MetricDot({ color }: { color: string }) {
  return <View style={[styles.metricDot, { backgroundColor: color }]} />;
}

export function FoodThumbnail({ label, size = 42 }: { label: string; size?: number }) {
  const theme = usePreviewTheme();
  const initials = label.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase();
  const source = resolveFoodArt(label);
  return (
    <View
      style={[
        styles.thumb,
        {
          width: size,
          height: size,
          borderRadius: Math.max(previewRadii.md, Math.round(size * 0.18)),
          backgroundColor: theme.colors.surfaceSoft,
          borderColor: theme.colors.border,
        },
      ]}
    >
      {source ? <Image source={source} style={styles.thumbImage} resizeMode="cover" /> : <PreviewText variant="caption" tone="accent">{initials}</PreviewText>}
    </View>
  );
}

export function WeightThumbnail({ size = 46, hasPhoto = false }: { size?: number; hasPhoto?: boolean }) {
  const theme = usePreviewTheme();
  const Scale = previewIcons.weight;
  const Photo = previewIcons.photo;
  return (
    <View
      style={[
        styles.thumb,
        styles.weightThumb,
        {
          width: size,
          height: size,
          borderRadius: Math.max(previewRadii.md, Math.round(size * 0.18)),
          backgroundColor: hasPhoto ? theme.accent.surface : theme.colors.surfaceSoft,
          borderColor: theme.colors.border,
        },
      ]}
      accessibilityLabel={hasPhoto ? 'Weight check-in photo' : 'Weight check-in photo placeholder'}
    >
      {hasPhoto ? <Photo size={Math.round(size * 0.42)} color={theme.accent.foreground} /> : <Scale size={Math.round(size * 0.44)} color={theme.colors.neutralIcon} />}
    </View>
  );
}

const styles = StyleSheet.create({
  listStack: { gap: 8 },
  row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9 },
  cardRow: { paddingHorizontal: 10, borderWidth: 1, borderRadius: 14 },
  plainRow: { borderBottomWidth: StyleSheet.hairlineWidth },
  compactRow: { minHeight: 58, paddingVertical: 7 },
  leading: { flexShrink: 0 },
  copy: { flex: 1, minWidth: 0, gap: 0 },
  trailing: { flexShrink: 0, alignItems: 'flex-end', justifyContent: 'center' },
  rowTitle: { fontSize: 14, lineHeight: 18, fontWeight: '700' },
  rowDetail: { fontSize: 11.5, lineHeight: 15 },
  metricDot: { width: 8, height: 8, borderRadius: 4 },
  thumb: { borderWidth: 1, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  thumbImage: { width: '100%', height: '100%' },
  weightThumb: { position: 'relative' },
  loadMore: { alignSelf: 'center', minHeight: 28, borderRadius: previewRadii.pill, paddingHorizontal: previewSpacing.sm, alignItems: 'center', justifyContent: 'center' },
  loadMoreText: { fontSize: 10.5, lineHeight: 13, fontWeight: '600' },
});
