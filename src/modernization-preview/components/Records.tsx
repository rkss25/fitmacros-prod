import { useEffect, useState, type ReactNode } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { previewIcons } from '../foundation/icons';
import { previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewMotion } from '../foundation/motion';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { CircularActionButton } from './Button';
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
    <View
      style={[
        styles.row,
        compact && styles.compactRow,
        card ? styles.cardRow : styles.plainRow,
        card ? { backgroundColor: theme.colors.surfaceEntry, borderColor: theme.colors.border } : { borderBottomColor: theme.colors.divider },
      ]}
    >
      {leading ? <View style={styles.leading}>{leading}</View> : null}
      <View style={styles.copy}>
        <PreviewText variant="label" numberOfLines={1} style={styles.rowTitle}>{title}</PreviewText>
        {detail ? (typeof detail === 'string' ? <PreviewText variant="caption" tone="muted" numberOfLines={1} style={styles.rowDetail}>{detail}</PreviewText> : detail) : null}
        {metadata}
      </View>
      {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
    </View>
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


export function RecordRemoveAction({ label, onPress, size = 28 }: { label: string; onPress: () => void; size?: number }) {
  const Remove = previewIcons.remove;
  return (
    <CircularActionButton
      label={label}
      tone="danger"
      size={size}
      onPress={onPress}
      icon={<Remove size={Math.max(15, Math.round(size * 0.56))} color="#FFFFFF" strokeWidth={2.6} />}
    />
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
  const motion = usePreviewMotion();
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const [animatedKeys, setAnimatedKeys] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    setVisibleCount(pageSize);
    setAnimatedKeys(new Set());
  }, [pageSize, resetKey]);

  if (!items.length) return <PreviewText variant="detail" tone="muted">{emptyText}</PreviewText>;

  const visible = items.slice(0, visibleCount);
  return (
    <View style={styles.listStack}>
      {visible.map((item, index) => {
        const key = keyExtractor(item);
        const row = renderItem(item, index);
        return animatedKeys.has(key)
          ? <Animated.View key={key} entering={FadeIn.duration(motion.fast)}>{row}</Animated.View>
          : <View key={key}>{row}</View>;
      })}
      {items.length > pageSize ? (
        <View style={styles.loadControls}>
          {visibleCount > pageSize ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Show fewer records"
              hitSlop={4}
              onPress={() => {
                setVisibleCount(pageSize);
                setAnimatedKeys(new Set());
              }}
              style={({ pressed }) => [
                styles.loadMore,
                {
                  backgroundColor: pressed ? theme.colors.surfaceSecondary : theme.colors.surfaceSoft,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <PreviewText variant="caption" tone="accent" style={styles.loadMoreText}>Show Less</PreviewText>
            </Pressable>
          ) : null}
          {visibleCount < items.length ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Show more records"
              hitSlop={4}
              onPress={() => {
                const nextCount = Math.min(visibleCount + pageSize, items.length);
                const nextKeys = items.slice(visibleCount, nextCount).map(keyExtractor);
                setAnimatedKeys((current) => new Set([...current, ...nextKeys]));
                setVisibleCount(nextCount);
              }}
              style={({ pressed }) => [
                styles.loadMore,
                {
                  backgroundColor: pressed ? theme.colors.surfaceSecondary : theme.colors.surfaceSoft,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <PreviewText variant="caption" tone="accent" style={styles.loadMoreText}>Show More</PreviewText>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

export function MetricDot({ color }: { color: string }) {
  return <View style={[styles.metricDot, { backgroundColor: color }]} />;
}

function EntryImagePlaceholder({ size }: { size: number }) {
  const theme = usePreviewTheme();
  const ImagePlaceholder = previewIcons.imagePlaceholder;
  return <ImagePlaceholder size={Math.round(size * 0.42)} color={theme.colors.neutralIcon} strokeWidth={1.8} />;
}

export function FoodThumbnail({ label, size = 42, placeholder = false }: { label: string; size?: number; placeholder?: boolean }) {
  const theme = usePreviewTheme();
  const source = placeholder ? undefined : resolveFoodArt(label);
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
      accessibilityLabel={placeholder ? 'No photo attached' : `${label} visual`}
    >
      {source ? <Image source={source} style={styles.thumbImage} resizeMode="cover" /> : <EntryImagePlaceholder size={size} />}
    </View>
  );
}

export function WeightThumbnail({ size = 46, hasPhoto = false }: { size?: number; hasPhoto?: boolean }) {
  const theme = usePreviewTheme();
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
      accessibilityLabel={hasPhoto ? 'Weight check-in photo attached' : 'No weight check-in photo attached'}
    >
      {hasPhoto ? <Photo size={Math.round(size * 0.42)} color={theme.accent.foreground} /> : <EntryImagePlaceholder size={size} />}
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
  loadControls: { minHeight: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: previewSpacing.xs },
  loadMore: { minHeight: 36, borderRadius: previewRadii.pill, borderWidth: 1, paddingHorizontal: previewSpacing.md, alignItems: 'center', justifyContent: 'center' },
  loadMoreText: { fontSize: 11.5, lineHeight: 15, fontWeight: '700' },
});
