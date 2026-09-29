import { useEffect, useState, type ReactNode } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { getPreviewGlassMaterial } from '../foundation/glass';
import { previewIcons } from '../foundation/icons';
import { previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewMotion } from '../foundation/motion';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { CircularActionButton } from './Button';
import { SectionCard } from './Cards';
import { ExpandableSection } from './Expandable';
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

export function RecordSection({
  title,
  icon,
  count,
  children,
  collapsible = false,
  defaultExpanded = true,
  appearance = 'default',
}: {
  title: string;
  icon?: ReactNode;
  count?: number;
  children: ReactNode;
  collapsible?: boolean;
  defaultExpanded?: boolean;
  appearance?: 'default' | 'glass';
}) {
  if (collapsible) {
    return (
      <ExpandableSection title={title} icon={icon} count={count} defaultExpanded={defaultExpanded} appearance={appearance}>
        {children}
      </ExpandableSection>
    );
  }

  return (
    <SectionCard title={title} icon={icon} count={count} headerDivider>
      {children}
    </SectionCard>
  );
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
  appearance = 'default',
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
  appearance?: 'default' | 'glass';
}) {
  const theme = usePreviewTheme();
  const glass = getPreviewGlassMaterial(theme.mode, 'soft');
  const body = (
    <>
      {leading ? <View style={styles.leading}>{leading}</View> : null}
      <View style={styles.copy}>
        <PreviewText variant="label" numberOfLines={1} style={styles.rowTitle}>{title}</PreviewText>
        {detail ? (typeof detail === 'string' ? <PreviewText variant="caption" tone="muted" numberOfLines={1} style={styles.rowDetail}>{detail}</PreviewText> : detail) : null}
        {metadata}
      </View>
    </>
  );
  const glassCard = card && appearance === 'glass';
  return (
    <View style={[
      styles.row,
      compact && styles.compactRow,
      card ? styles.cardRow : styles.plainRow,
      glassCard && styles.glassRow,
      card
        ? { backgroundColor: glassCard ? glass.surface : theme.colors.surfaceEntry, borderColor: glassCard ? glass.border : theme.colors.border }
        : { borderBottomColor: theme.colors.divider },
      glassCard ? glass.webBackdrop : undefined,
      glassCard ? glass.webRaised : undefined,
    ]}>
      {onPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel || title}
          onPress={onPress}
          style={({ pressed }) => [styles.rowBody, pressed && { opacity: 0.86 }]}
        >{body}</Pressable>
      ) : <View style={styles.rowBody}>{body}</View>}
      {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
    </View>
  );
}

export function RecordRemoveAction({ label, onPress, size = 28, tone = 'danger' }: { label: string; onPress: () => void; size?: number; tone?: 'danger' | 'neutral' }) {
  const theme = usePreviewTheme();
  const Remove = previewIcons.remove;
  return (
    <CircularActionButton
      label={label}
      tone={tone}
      size={size}
      onPress={onPress}
      icon={<Remove size={Math.max(15, Math.round(size * 0.56))} color={tone === 'neutral' ? theme.colors.neutralIcon : '#FFFFFF'} strokeWidth={2.6} />}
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
  const [expanded, setExpanded] = useState(false);
  const [animatedKeys, setAnimatedKeys] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    setExpanded(false);
    setAnimatedKeys(new Set());
  }, [pageSize, resetKey]);

  if (!items.length) return <PreviewText variant="detail" tone="muted">{emptyText}</PreviewText>;

  const hasOverflow = items.length > pageSize;
  const visible = expanded || !hasOverflow ? items : items.slice(0, pageSize);
  return (
    <View style={styles.listStack}>
      {visible.map((item, index) => {
        const key = keyExtractor(item);
        const row = renderItem(item, index);
        return animatedKeys.has(key)
          ? <Animated.View key={key} entering={FadeIn.duration(motion.fast)}>{row}</Animated.View>
          : <View key={key}>{row}</View>;
      })}
      {hasOverflow ? (
        <View style={styles.loadControls}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={expanded ? 'Show fewer records' : 'Show all records'}
            hitSlop={4}
            onPress={() => {
              if (expanded) {
                setExpanded(false);
                setAnimatedKeys(new Set());
                return;
              }
              setAnimatedKeys(new Set(items.slice(pageSize).map(keyExtractor)));
              setExpanded(true);
            }}
            style={({ pressed }) => [
              styles.loadMore,
              {
                backgroundColor: pressed ? theme.colors.surfaceSecondary : theme.colors.surfaceSoft,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <PreviewText variant="caption" tone="accent" style={styles.loadMoreText}>{expanded ? 'Show Less' : 'Show More'}</PreviewText>
          </Pressable>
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

export function RecordVisualSlot({ children, size = 46, label, circular = false }: { children: ReactNode; size?: number; label: string; circular?: boolean }) {
  const theme = usePreviewTheme();
  return <View accessibilityLabel={label} style={[styles.thumb, { width: size, height: size, borderRadius: circular ? size / 2 : Math.max(previewRadii.md, Math.round(size * 0.18)), backgroundColor: theme.colors.surfaceSoft, borderColor: theme.colors.border }]}>{children}</View>;
}

export function FoodThumbnail({ label, size = 46, placeholder = false, photoAttached = false, circular = false }: { label: string; size?: number; placeholder?: boolean; photoAttached?: boolean; circular?: boolean }) {
  const source = placeholder ? undefined : resolveFoodArt(label) || (photoAttached ? FOOD_ART['chicken & rice bowl'] : undefined);
  return <RecordVisualSlot size={size} circular={circular} label={source ? `${label} visual` : 'No photo attached'}>{source ? <Image source={source} style={styles.thumbImage} resizeMode="cover" /> : <EntryImagePlaceholder size={size} />}</RecordVisualSlot>;
}

export function WeightThumbnail({ size = 46, hasPhoto = false }: { size?: number; hasPhoto?: boolean }) {
  const theme = usePreviewTheme();
  const Photo = previewIcons.photo;
  return <RecordVisualSlot size={size} label={hasPhoto ? 'Weight check-in photo attached' : 'No weight check-in photo attached'}>{hasPhoto ? <Photo size={Math.round(size * 0.42)} color={theme.accent.foreground} /> : <EntryImagePlaceholder size={size} />}</RecordVisualSlot>;
}

const styles = StyleSheet.create({
  listStack: { gap: 8 },
  row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9 },
  cardRow: { paddingHorizontal: 10, borderWidth: 1, borderRadius: 14 },
  glassRow: { minHeight: 64, borderRadius: 13, paddingVertical: 8 },
  plainRow: { borderBottomWidth: StyleSheet.hairlineWidth },
  compactRow: { minHeight: 58, paddingVertical: 7 },
  rowBody: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 12 },
  leading: { flexShrink: 0 },
  copy: { flex: 1, minWidth: 0, gap: 0 },
  trailing: { flexShrink: 0, alignItems: 'flex-end', justifyContent: 'center' },
  rowTitle: { fontSize: 14, lineHeight: 18, fontWeight: '700' },
  rowDetail: { fontSize: 11.5, lineHeight: 15 },
  metricDot: { width: 8, height: 8, borderRadius: 4 },
  thumb: { borderWidth: 1, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  thumbImage: { width: '100%', height: '100%' },
  loadControls: { minHeight: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: previewSpacing.xs },
  loadMore: { minHeight: 36, borderRadius: previewRadii.pill, borderWidth: 1, paddingHorizontal: previewSpacing.md, alignItems: 'center', justifyContent: 'center' },
  loadMoreText: { fontSize: 11.5, lineHeight: 15, fontWeight: '700' },
});
