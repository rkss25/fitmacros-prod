import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { previewIcons } from '../foundation/icons';
import { previewAuthenticatedSectionGeometry, previewRadii, previewSpacing } from '../foundation/tokens';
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
  borderless = true,
  quietSurface = true,
  animateCount = false,
}: {
  title: string;
  icon?: ReactNode;
  count?: number;
  children: ReactNode;
  collapsible?: boolean;
  defaultExpanded?: boolean;
  borderless?: boolean;
  quietSurface?: boolean;
  animateCount?: boolean;
}) {
  if (collapsible) {
    return (
      <ExpandableSection title={title} icon={icon} count={count} defaultExpanded={defaultExpanded} borderless={borderless} quietSurface={quietSurface} showDivider={!borderless} animateCount={animateCount}>
        {children}
      </ExpandableSection>
    );
  }

  return (
    <SectionCard title={title} icon={icon} count={count} animateCount={animateCount}>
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
  compact = true,
}: {
  leading?: ReactNode;
  title: string;
  detail?: ReactNode;
  metadata?: ReactNode;
  trailing?: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  compact?: boolean;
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
      { borderBottomColor: theme.colors.divider, backgroundColor: theme.colors.surfaceEntry },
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
  icon = 'decrease',
}: {
  label: string;
  onPress: () => void;
  size?: number;
  icon?: 'decrease' | 'delete';
}) {
  const ActionIcon = previewIcons[icon];
  return (
    <CircularActionButton
      label={label}
      tone="danger"
      size={size}
      onPress={onPress}
      icon={<ActionIcon size={Math.max(16, Math.round(size * 0.56))} color="#FFFFFF" strokeWidth={2.3} />}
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
  revealMode = 'all',
  divided: _divided = true,
  animateMutations = false,
}: {
  items: readonly T[];
  renderItem: (item: T, index: number) => ReactNode;
  keyExtractor: (item: T) => string;
  emptyText: string;
  resetKey?: string;
  pageSize?: number;
  revealMode?: 'all' | 'paged';
  divided?: boolean;
  animateMutations?: boolean;
}) {
  const theme = usePreviewTheme();
  const motion = usePreviewMotion();
  const focusSection = useAuthenticatedScrollFocus();
  const listRef = useRef<View>(null);
  const loadControlsRef = useRef<View>(null);
  const rowRefs = useRef<Record<string, View | null>>({});
  const pendingFocusRef = useRef<'expand' | 'collapse' | null>(null);
  const collapseAnchorYRef = useRef<number | null>(null);
  const mutationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mutationFrameRef = useRef<number | null>(null);
  const mountedRef = useRef(true);
  const previousItemsRef = useRef<readonly T[]>(items);
  const [expanded, setExpanded] = useState(false);
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const [visualItems, setVisualItems] = useState<readonly T[]>(items);
  const [mutationPrimaryKeys, setMutationPrimaryKeys] = useState<readonly string[] | null>(null);
  const [rowVisibility, setRowVisibility] = useState<Record<string, boolean>>(() => Object.fromEntries(
    items.map((item) => [keyExtractor(item), true]),
  ));
  const itemSignature = items.map(keyExtractor).join('\u001F');

  const clearMutationSchedule = () => {
    if (mutationTimerRef.current) {
      clearTimeout(mutationTimerRef.current);
      mutationTimerRef.current = null;
    }
    if (mutationFrameRef.current !== null) {
      cancelAnimationFrame(mutationFrameRef.current);
      mutationFrameRef.current = null;
    }
  };

  const allRowsVisible = (source: readonly T[]) => Object.fromEntries(
    source.map((item) => [keyExtractor(item), true]),
  );

  useEffect(() => () => {
    mountedRef.current = false;
    clearMutationSchedule();
  }, []);

  useEffect(() => {
    pendingFocusRef.current = null;
    collapseAnchorYRef.current = null;
    setExpanded(false);
    setVisibleCount(pageSize);

    if (animateMutations) {
      clearMutationSchedule();
      previousItemsRef.current = items;
      setVisualItems(items);
      setMutationPrimaryKeys(null);
      setRowVisibility(allRowsVisible(items));
    }
  }, [pageSize, resetKey, revealMode]);

  useEffect(() => {
    if (!animateMutations) {
      previousItemsRef.current = items;
      return;
    }

    const previousItems = previousItemsRef.current;
    const previousKeys = previousItems.map(keyExtractor);
    const nextKeys = items.map(keyExtractor);
    if (previousKeys.join('\u001F') === nextKeys.join('\u001F')) {
      previousItemsRef.current = items;
      return;
    }

    clearMutationSchedule();

    const nextKeySet = new Set(nextKeys);
    const previousKeySet = new Set(previousKeys);
    const previousPrimarySet = new Set(previousKeys.slice(0, pageSize));
    const nextPrimarySet = new Set(nextKeys.slice(0, pageSize));
    const addedKeys = nextKeys.filter((key) => !previousKeySet.has(key));
    const removedKeys = previousKeys.filter((key) => !nextKeySet.has(key));
    const addedKeySet = new Set(addedKeys);
    const removedKeySet = new Set(removedKeys);
    const mergedItems = [...items];

    previousItems.forEach((item, index) => {
      const key = keyExtractor(item);
      if (!nextKeySet.has(key)) {
        mergedItems.splice(Math.min(index, mergedItems.length), 0, item);
      }
    });

    const transitionPrimaryKeys = mergedItems
      .map(keyExtractor)
      .filter((key) => previousPrimarySet.has(key) || nextPrimarySet.has(key));
    const transitionPrimarySet = new Set(transitionPrimaryKeys);

    const initialVisibility: Record<string, boolean> = {};
    const nextVisibility: Record<string, boolean> = {};

    mergedItems.forEach((item) => {
      const key = keyExtractor(item);
      initialVisibility[key] = addedKeySet.has(key)
        ? false
        : !expanded && nextPrimarySet.has(key) && !previousPrimarySet.has(key)
          ? false
          : true;

      nextVisibility[key] = removedKeySet.has(key)
        ? false
        : !expanded && transitionPrimarySet.has(key)
          ? nextPrimarySet.has(key)
          : true;
    });

    const removedIndex = removedKeys.length
      ? Math.min(...removedKeys.map((key) => previousKeys.indexOf(key)).filter((index) => index >= 0))
      : -1;
    let anchorKey: string | null = null;

    if (removedIndex >= 0) {
      for (let index = removedIndex + 1; index < previousKeys.length; index += 1) {
        const key = previousKeys[index];
        if (nextKeySet.has(key) && initialVisibility[key]) {
          anchorKey = key;
          break;
        }
      }
      if (!anchorKey) {
        for (let index = removedIndex - 1; index >= 0; index -= 1) {
          const key = previousKeys[index];
          if (nextKeySet.has(key) && initialVisibility[key]) {
            anchorKey = key;
            break;
          }
        }
      }
    }

    previousItemsRef.current = items;

    const beginTransition = (anchorY: number | null) => {
      if (!mountedRef.current) return;

      setVisualItems(mergedItems);
      setMutationPrimaryKeys(transitionPrimaryKeys);
      setRowVisibility(initialVisibility);

      mutationFrameRef.current = requestAnimationFrame(() => {
        mutationFrameRef.current = null;
        if (!mountedRef.current) return;
        setRowVisibility(nextVisibility);
      });

      const settleDelay = motion.reducedMotion
        ? 0
        : Math.max(motion.standard, EXPANDABLE_COLLAPSE_DURATION);

      mutationTimerRef.current = setTimeout(() => {
        mutationTimerRef.current = null;
        if (!mountedRef.current) return;

        setVisualItems(items);
        setMutationPrimaryKeys(null);
        setRowVisibility(allRowsVisible(items));

        const addedVisibleKey = addedKeys.find((key) => {
          const index = nextKeys.indexOf(key);
          return index >= 0 && (expanded || index < pageSize);
        });

        mutationFrameRef.current = requestAnimationFrame(() => {
          mutationFrameRef.current = null;
          if (!mountedRef.current) return;

          if (addedVisibleKey) {
            focusSection(rowRefs.current[addedVisibleKey], { ensureVisible: true, topGap: 12 });
          } else if (anchorKey && anchorY !== null) {
            focusSection(rowRefs.current[anchorKey], { anchorY });
          }
        });
      }, settleDelay);
    };

    if (anchorKey && rowRefs.current[anchorKey]) {
      rowRefs.current[anchorKey]?.measureInWindow((_x, y) => {
        if (mountedRef.current) beginTransition(y);
      });
    } else {
      beginTransition(null);
    }
  }, [animateMutations, itemSignature]);

  useEffect(() => {
    const focusMode = pendingFocusRef.current;
    if (!focusMode) return undefined;

    const delay = motion.reducedMotion ? 0 : motion.recordReveal;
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
  }, [expanded, visibleCount, focusSection, motion.recordReveal, motion.reducedMotion]);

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

  const collapsePagedOverflow = () => {
    const control = loadControlsRef.current;
    if (!control) {
      pendingFocusRef.current = 'collapse';
      setVisibleCount(pageSize);
      return;
    }

    control.measureInWindow((_x, y) => {
      collapseAnchorYRef.current = y;
      pendingFocusRef.current = 'collapse';
      setVisibleCount(pageSize);
    });
  };

  const renderLoadControl = ({
    showMore,
    onPress,
  }: {
    showMore: boolean;
    onPress: () => void;
  }) => (
    <View ref={loadControlsRef} style={styles.loadControls}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={showMore ? 'Show more records' : 'Show fewer records'}
        hitSlop={4}
        onPress={onPress}
        style={({ pressed }) => [
          styles.loadMore,
          {
            backgroundColor: pressed ? theme.colors.surfaceNeutralStrong : theme.colors.surfaceNeutral,
          },
        ]}
      >
        <PreviewText variant="caption" tone="accent" style={styles.loadMoreText}>{showMore ? 'Show More' : 'Show Less'}</PreviewText>
      </Pressable>
    </View>
  );

  const loadMoreControl = renderLoadControl({
    showMore: !expanded,
    onPress: () => {
      if (expanded) {
        collapseOverflow();
        return;
      }
      pendingFocusRef.current = 'expand';
      setExpanded(true);
    },
  });

  const renderStaticRows = (rows: readonly T[], indexOffset = 0) => rows.map((item, index) => (
    <View key={keyExtractor(item)}>
      {renderItem(item, index + indexOffset)}
    </View>
  ));

  if (animateMutations) {
    const stablePrimaryKeys = items.slice(0, pageSize).map(keyExtractor);
    const primarySet = new Set(mutationPrimaryKeys ?? stablePrimaryKeys);
    const primaryVisualItems = visualItems.filter((item) => primarySet.has(keyExtractor(item)));
    const overflowVisualItems = visualItems.filter((item) => !primarySet.has(keyExtractor(item)));

    const renderMutationRows = (rows: readonly T[]) => rows.map((item, index) => {
      const key = keyExtractor(item);
      const currentIndex = items.findIndex((candidate) => keyExtractor(candidate) === key);
      return (
        <MeasuredReveal key={key} visible={rowVisibility[key] !== false}>
          <View
            ref={(node) => {
              rowRefs.current[key] = node;
            }}
          >
            {renderItem(item, currentIndex >= 0 ? currentIndex : index)}
          </View>
        </MeasuredReveal>
      );
    });

    return (
      <View ref={listRef} style={styles.listStack}>
        <View style={styles.recordRows}>
          {renderMutationRows(primaryVisualItems)}
        </View>

        <MeasuredReveal visible={expanded} duration={motion.recordReveal}>
          <View style={[styles.recordRows, styles.overflowRows]}>
            {renderMutationRows(overflowVisualItems)}
          </View>
        </MeasuredReveal>

        <MeasuredReveal visible={items.length > pageSize}>
          {loadMoreControl}
        </MeasuredReveal>

        <MeasuredReveal visible={items.length === 0}>
          <View style={styles.emptyState}>
            <PreviewText variant="detail" tone="muted">{emptyText}</PreviewText>
          </View>
        </MeasuredReveal>
      </View>
    );
  }

  if (!items.length) return <PreviewText variant="detail" tone="muted">{emptyText}</PreviewText>;

  if (revealMode === 'paged' && !animateMutations) {
    const cappedVisibleCount = Math.min(Math.max(pageSize, visibleCount), items.length);
    const primaryItems = items.slice(0, Math.min(pageSize, items.length));
    const overflowPages: Array<{ start: number; items: readonly T[] }> = [];

    for (let start = pageSize; start < items.length; start += pageSize) {
      overflowPages.push({ start, items: items.slice(start, Math.min(items.length, start + pageSize)) });
    }

    const hasMore = cappedVisibleCount < items.length;
    const canCollapse = cappedVisibleCount > pageSize;

    return (
      <View ref={listRef} style={styles.listStack}>
        <View style={styles.recordRows}>
          {renderStaticRows(primaryItems)}
        </View>

        {overflowPages.map((page) => (
          <MeasuredReveal
            key={`page-${page.start}`}
            visible={page.start < cappedVisibleCount}
            duration={motion.recordReveal}
          >
            <View style={[styles.recordRows, styles.overflowRows]}>
              {renderStaticRows(page.items, page.start)}
            </View>
          </MeasuredReveal>
        ))}

        {items.length > pageSize
          ? renderLoadControl({
              showMore: hasMore,
              onPress: () => {
                if (hasMore) {
                  pendingFocusRef.current = 'expand';
                  setVisibleCount((current) => Math.min(items.length, Math.max(pageSize, current) + pageSize));
                  return;
                }
                if (canCollapse) collapsePagedOverflow();
              },
            })
          : null}
      </View>
    );
  }

  const hasOverflow = items.length > pageSize;
  const primaryItems = hasOverflow ? items.slice(0, pageSize) : items;
  const overflowItems = hasOverflow ? items.slice(pageSize) : [];

  return (
    <View ref={listRef} style={styles.listStack}>
      <View style={styles.recordRows}>
        {renderStaticRows(primaryItems)}
      </View>

      {hasOverflow ? (
        <>
          <MeasuredReveal visible={expanded} duration={motion.recordReveal}>
            <View style={[styles.recordRows, styles.overflowRows]}>
              {renderStaticRows(overflowItems, pageSize)}
            </View>
          </MeasuredReveal>

          {loadMoreControl}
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
  listStack: { gap: 0, marginTop: -previewAuthenticatedSectionGeometry.entryRowVerticalInset },
  emptyState: { paddingVertical: 2 },
  recordRows: { gap: 0 },
  overflowRows: { paddingTop: 0 },
  row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9, borderBottomWidth: StyleSheet.hairlineWidth },
  compactRow: { minHeight: 64, paddingVertical: previewAuthenticatedSectionGeometry.entryRowVerticalInset },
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