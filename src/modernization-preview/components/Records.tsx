import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { previewIcons } from '../foundation/icons';
import { previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewMotion } from '../foundation/motion';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { CircularActionButton } from './Button';
import { SectionCard } from './Cards';
import { EXPANDABLE_COLLAPSE_DURATION, ExpandableSection, MeasuredReveal } from './Expandable';
import { useAuthenticatedScrollFocus } from './Shells';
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
  borderless = false,
  quietSurface = false,
}: {
  title: string;
  icon?: ReactNode;
  count?: number;
  children: ReactNode;
  collapsible?: boolean;
  defaultExpanded?: boolean;
  borderless?: boolean;
  quietSurface?: boolean;
}) {
  if (collapsible) {
    return (
      <ExpandableSection title={title} icon={icon} count={count} defaultExpanded={defaultExpanded} borderless={borderless} quietSurface={quietSurface} showDivider={!borderless}>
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
  return (
    <View style={[
      styles.row,
      compact && styles.compactRow,
      card ? styles.cardRow : styles.plainRow,
      card ? { backgroundColor: theme.colors.surface } : { borderBottomColor: theme.colors.divider },
      card && theme.shadows.subtle,
    ]}>
      {onPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel || title}
          onPress={onPress}
          style={({ pressed }) => [styles.rowBody, pressed && { opacity: 0.9, transform: [{ scale: 1.006 }] }]}
        >{body}</Pressable>
      ) : <View style={styles.rowBody}>{body}</View>}
      {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
    </View>
  );
}

export function RecordRemoveAction({
  label,
  onPress,
  size = 28,
  icon = 'remove',
}: {
  label: string;
  onPress: () => void;
  size?: number;
  icon?: 'remove' | 'delete';
}) {
  const ActionIcon = previewIcons[icon];
  return (
    <CircularActionButton
      label={label}
      tone="danger"
      size={size}
      onPress={onPress}
      icon={<ActionIcon size={Math.max(16, Math.round(size * 0.54))} color="#FFFFFF" strokeWidth={2.4} />}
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
  divided = false,
}: {
  items: readonly T[];
  renderItem: (item: T, index: number) => ReactNode;
  keyExtractor: (item: T) => string;
  emptyText: string;
  resetKey?: string;
  pageSize?: number;
  divided?: boolean;
}) {
  const theme = usePreviewTheme();
  const motion = usePreviewMotion();
  const focusSection = useAuthenticatedScrollFocus();
  const listRef = useRef<View>(null);
  const loadControlsRef = useRef<View>(null);
  const pendingFocusRef = useRef<'expand' | 'collapse' | null>(null);
  const collapseAnchorYRef = useRef<number | null>(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    pendingFocusRef.current = null;
    collapseAnchorYRef.current = null;
    setExpanded(false);
  }, [pageSize, resetKey]);

  useEffect(() => {
    const focusMode = pendingFocusRef.current;
    if (!focusMode) return undefined;

    const delay = motion.reducedMotion
      ? 0
      : focusMode === 'expand' ? motion.standard : EXPANDABLE_COLLAPSE_DURATION;
    const timer = setTimeout(() => {
      pendingFocusRef.current = null;

      if (focusMode === 'expand') {
        focusSection(listRef.current);
        return;
      }

      const anchorY = collapseAnchorYRef.current;
      collapseAnchorYRef.current = null;
      if (anchorY !== null) {
        focusSection(loadControlsRef.current, { anchorY });
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [expanded, focusSection, motion.reducedMotion, motion.standard]);

  if (!items.length) return <PreviewText variant="detail" tone="muted">{emptyText}</PreviewText>;

  const hasOverflow = items.length > pageSize;
  const primaryItems = hasOverflow ? items.slice(0, pageSize) : items;
  const overflowItems = hasOverflow ? items.slice(pageSize) : [];

  const renderRows = (rows: readonly T[], indexOffset = 0) => rows.map((item, index) => (
    <View key={keyExtractor(item)}>
      {renderItem(item, index + indexOffset)}
    </View>
  ));

  const collapseOverflow = () => {
    const control = loadControlsRef.current;
    if (!control) {
      pendingFocusRef.current = 'collapse';
      setExpanded(false);
      return;
    }

    control.measureInWindow((_x, y) => {
      collapseAnchorYRef.current = y;
      pendingFocusRef.current = 'collapse';
      setExpanded(false);
    });
  };

  return (
    <View ref={listRef} style={styles.listStack}>
      <View style={[styles.recordRows, divided && styles.dividedRecordRows]}>
        {renderRows(primaryItems)}
      </View>

      {hasOverflow ? (
        <>
          <MeasuredReveal visible={expanded}>
            <View style={[
              styles.recordRows,
              styles.overflowRows,
              divided && styles.dividedRecordRows,
              divided && styles.dividedOverflowRows,
            ]}>
              {renderRows(overflowItems, pageSize)}
            </View>
          </MeasuredReveal>

          <View ref={loadControlsRef} style={styles.loadControls}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={expanded ? 'Show fewer records' : 'Show all records'}
              hitSlop={4}
              onPress={() => {
                if (expanded) {
                  collapseOverflow();
                  return;
                }
                pendingFocusRef.current = 'expand';
                setExpanded(true);
              }}
              style={({ pressed }) => [
                styles.loadMore,
                {
                  backgroundColor: pressed ? theme.colors.surfaceNeutralStrong : theme.colors.surfaceNeutral,
                },
              ]}
            >
              <PreviewText variant="caption" tone="accent" style={styles.loadMoreText}>{expanded ? 'Show Less' : 'Show More'}</PreviewText>
            </Pressable>
          </View>
        </>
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

export function RecordVisualSlot({ children, size = 46, label }: { children: ReactNode; size?: number; label: string }) {
  const theme = usePreviewTheme();
  return <View accessibilityLabel={label} style={[styles.thumb, { width: size, height: size, borderRadius: Math.max(previewRadii.md, Math.round(size * 0.18)), backgroundColor: theme.colors.surfaceNeutral }]}>{children}</View>;
}

export function FoodThumbnail({ label, size = 46, placeholder = false, photoAttached = false }: { label: string; size?: number; placeholder?: boolean; photoAttached?: boolean }) {
  const source = placeholder ? undefined : resolveFoodArt(label) || (photoAttached ? FOOD_ART['chicken & rice bowl'] : undefined);
  return <RecordVisualSlot size={size} label={source ? `${label} visual` : 'No photo attached'}>{source ? <Image source={source} style={styles.thumbImage} resizeMode="cover" /> : <EntryImagePlaceholder size={size} />}</RecordVisualSlot>;
}

export function WeightThumbnail({ size = 46, hasPhoto = false }: { size?: number; hasPhoto?: boolean }) {
  const theme = usePreviewTheme();
  const Photo = previewIcons.photo;
  return <RecordVisualSlot size={size} label={hasPhoto ? 'Weight check-in photo attached' : 'No weight check-in photo attached'}>{hasPhoto ? <Photo size={Math.round(size * 0.42)} color={theme.accent.foreground} /> : <EntryImagePlaceholder size={size} />}</RecordVisualSlot>;
}

const styles = StyleSheet.create({
  listStack: { gap: 0 },
  recordRows: { gap: 10 },
  dividedRecordRows: { gap: 0 },
  overflowRows: { paddingTop: 10 },
  dividedOverflowRows: { paddingTop: 0 },
  row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9 },
  cardRow: { paddingHorizontal: 10, borderRadius: 14 },
  plainRow: { borderBottomWidth: StyleSheet.hairlineWidth },
  compactRow: { minHeight: 64, paddingVertical: 10 },
  rowBody: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 12 },
  leading: { flexShrink: 0 },
  copy: { flex: 1, minWidth: 0, gap: 0 },
  trailing: { flexShrink: 0, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontSize: 14, lineHeight: 18, fontWeight: '700' },
  rowDetail: { fontSize: 11.5, lineHeight: 15 },
  metricDot: { width: 8, height: 8, borderRadius: 4 },
  thumb: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  thumbImage: { width: '100%', height: '100%' },
  loadControls: { minHeight: 36, marginTop: 10, paddingTop: 2, paddingBottom: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: previewSpacing.xs },
  loadMore: { minHeight: 36, borderRadius: previewRadii.pill, paddingHorizontal: previewSpacing.md, alignItems: 'center', justifyContent: 'center' },
  loadMoreText: { fontSize: 11.5, lineHeight: 15, fontWeight: '700' },
});