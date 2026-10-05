import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, View, type StyleProp, type TextStyle } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { usePreviewMotion } from '../foundation/motion';
import { previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { MetricBox, MetricBoxRow } from './AppPatterns';
import { IconButton } from './Button';
import { MeasuredReveal } from './Expandable';
import { PreviewText } from './PreviewText';
import { FoodThumbnail } from './Records';

export type FoodNutritionValues = {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
};

function BillboardText({
  children,
  axis,
  visibleLines,
  lineHeight,
  variant,
  tone = 'primary',
  style,
}: {
  children: string;
  axis: 'horizontal' | 'vertical';
  visibleLines: number;
  lineHeight: number;
  variant: 'caption' | 'label';
  tone?: 'primary' | 'muted';
  style?: StyleProp<TextStyle>;
}) {
  const motion = usePreviewMotion();
  const offset = useRef(new Animated.Value(0)).current;
  const [viewportSize, setViewportSize] = useState(0);
  const [contentSize, setContentSize] = useState(0);
  const horizontal = axis === 'horizontal';
  const maximumViewportSize = lineHeight * visibleLines;
  const resolvedViewportSize = horizontal
    ? lineHeight
    : Math.min(maximumViewportSize, Math.max(lineHeight, contentSize || lineHeight));
  const overflow = contentSize > viewportSize + 2;

  useEffect(() => {
    offset.stopAnimation();
    offset.setValue(0);
    if (!overflow || motion.reducedMotion || contentSize <= 0 || viewportSize <= 0) return undefined;

    const speedPxPerSecond = horizontal ? 30 : 18;
    const duration = Math.max(2800, Math.round((contentSize / speedPxPerSecond) * 1000));
    const loop = Animated.loop(
      Animated.timing(offset, {
        toValue: -contentSize,
        duration,
        easing: Easing.linear,
        useNativeDriver: Platform.OS !== 'web',
      }),
      { resetBeforeIteration: true },
    );

    loop.start();
    return () => {
      loop.stop();
      offset.setValue(0);
    };
  }, [contentSize, horizontal, motion.reducedMotion, offset, overflow, viewportSize]);

  const measurement = horizontal ? (
    <View
      pointerEvents="none"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.billboardMeasure}
    >
      <ScrollView
        horizontal
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        style={{ height: lineHeight }}
        onContentSizeChange={(width) => setContentSize(width)}
      >
        <PreviewText
          variant={variant}
          tone={tone}
          numberOfLines={1}
          ellipsizeMode="clip"
          style={[style, styles.billboardHorizontalCopy]}
        >
          {children}
        </PreviewText>
      </ScrollView>
    </View>
  ) : (
    <PreviewText
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      variant={variant}
      tone={tone}
      style={[style, styles.billboardMeasure]}
      onTextLayout={(event) => setContentSize(Math.max(lineHeight, event.nativeEvent.lines.length * lineHeight))}
    >
      {children}
    </PreviewText>
  );

  const copyStyle = horizontal
    ? [styles.billboardHorizontalCopy, { width: contentSize }]
    : [styles.billboardVerticalCopy, { height: contentSize }];

  return (
    <View
      style={[styles.billboardViewport, { height: resolvedViewportSize }]}
      onLayout={(event) => setViewportSize(horizontal ? event.nativeEvent.layout.width : event.nativeEvent.layout.height)}
    >
      {measurement}

      {overflow && !motion.reducedMotion ? (
        <Animated.View
          style={[
            horizontal ? styles.billboardHorizontalTrack : styles.billboardVerticalTrack,
            { transform: [horizontal ? { translateX: offset } : { translateY: offset }] },
          ]}
        >
          {[0, 1].map((copyIndex) => (
            <View
              key={copyIndex}
              accessible={copyIndex === 0}
              accessibilityElementsHidden={copyIndex !== 0}
              importantForAccessibility={copyIndex === 0 ? 'auto' : 'no-hide-descendants'}
              style={copyStyle}
            >
              <PreviewText
                variant={variant}
                tone={tone}
                numberOfLines={horizontal ? 1 : undefined}
                ellipsizeMode={horizontal ? 'clip' : undefined}
                style={style}
              >
                {children}
              </PreviewText>
            </View>
          ))}
        </Animated.View>
      ) : (
        <PreviewText
          variant={variant}
          tone={tone}
          numberOfLines={visibleLines}
          ellipsizeMode={horizontal ? 'clip' : undefined}
          style={style}
        >
          {children}
        </PreviewText>
      )}
    </View>
  );
}

function FoodDetailMetaRow({
  icon,
  children,
}: {
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <View style={styles.detailMetaRow}>
      <View style={styles.detailMetaIcon}>{icon}</View>
      <View style={styles.detailMetaValue}>{children}</View>
    </View>
  );
}

export function FoodModalSummary({
  foodId,
  name,
  description,
  photoAttached = false,
  photoSize = 82,
  servingText,
  timestampText,
  contextText,
}: {
  foodId?: string;
  name: string;
  description?: string;
  photoAttached?: boolean;
  photoSize?: number;
  servingText?: string;
  timestampText?: string;
  contextText?: ReactNode;
}) {
  const theme = usePreviewTheme();
  const DescriptionIcon = previewIcons.foodDescription;
  const ServingIcon = previewIcons.foodServing;
  const TimestampIcon = previewIcons.foodTimestamp;

  return (
    <View style={styles.summary}>
      <FoodThumbnail foodId={foodId} label={name} size={photoSize} photoAttached={photoAttached} />
      <View style={styles.summaryCopy}>
        <BillboardText axis="horizontal" visibleLines={1} lineHeight={20} variant="label" style={styles.foodName}>
          {name}
        </BillboardText>

        {description ? (
          <FoodDetailMetaRow icon={<DescriptionIcon size={13} color={theme.colors.textMuted} />}>
            <BillboardText axis="vertical" visibleLines={2} lineHeight={15} variant="caption" tone="muted" style={styles.detailMetaText}>
              {description}
            </BillboardText>
          </FoodDetailMetaRow>
        ) : null}

        {servingText ? (
          <FoodDetailMetaRow icon={<ServingIcon size={13} color={theme.colors.textMuted} />}>
            <PreviewText variant="caption" tone="muted" numberOfLines={1} style={styles.detailMetaText}>{servingText}</PreviewText>
          </FoodDetailMetaRow>
        ) : null}

        {timestampText ? (
          <FoodDetailMetaRow icon={<TimestampIcon size={13} color={theme.colors.textMuted} />}>
            <PreviewText variant="caption" tone="muted" numberOfLines={1} style={styles.detailMetaText}>{timestampText}</PreviewText>
          </FoodDetailMetaRow>
        ) : null}

        {contextText ? <View style={styles.contextText}>{contextText}</View> : null}
      </View>
    </View>
  );
}

export function FoodNutritionBoxes({ nutrition }: { nutrition: FoodNutritionValues }) {
  const theme = usePreviewTheme();
  return (
    <MetricBoxRow>
      <MetricBox value={nutrition.calories.toLocaleString()} unit="kcal" color={theme.metrics.calories} icon={<previewIcons.calories size={16} color={theme.metrics.calories} />} />
      <MetricBox value={String(nutrition.proteinG)} unit="g" color={theme.metrics.protein} icon={<previewIcons.protein size={16} color={theme.metrics.protein} />} />
      <MetricBox value={String(nutrition.carbsG)} unit="g" color={theme.metrics.carbs} icon={<previewIcons.carbs size={16} color={theme.metrics.carbs} />} />
      <MetricBox value={String(nutrition.fatG)} unit="g" color={theme.metrics.fats} icon={<previewIcons.fats size={16} color={theme.metrics.fats} />} />
    </MetricBoxRow>
  );
}

const DETAILS_LINE_HEIGHT = 19;
const DETAILS_COLLAPSED_LINES = 5;
const DETAILS_EXPANDED_LINES = 10;
const DETAILS_COLLAPSED_HEIGHT = DETAILS_LINE_HEIGHT * DETAILS_COLLAPSED_LINES;
const DETAILS_MAXIMIZED_HEIGHT = DETAILS_LINE_HEIGHT * DETAILS_EXPANDED_LINES;
const DETAILS_EXPANSION_HEIGHT = DETAILS_MAXIMIZED_HEIGHT - DETAILS_COLLAPSED_HEIGHT;

function DetailsScrollCue({
  visible,
  onPress,
}: {
  visible: boolean;
  onPress: () => void;
}) {
  const theme = usePreviewTheme();
  const motion = usePreviewMotion();
  const pulse = useRef(new Animated.Value(0)).current;
  const DownIcon = previewIcons.expand;

  useEffect(() => {
    pulse.stopAnimation();
    pulse.setValue(0);
    if (!visible || motion.reducedMotion) return undefined;

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 520,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 520,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
    );

    loop.start();
    return () => {
      loop.stop();
      pulse.setValue(0);
    };
  }, [motion.reducedMotion, pulse, visible]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.detailsScrollCue,
        {
          backgroundColor: theme.colors.surfaceRaised,
          opacity: motion.reducedMotion
            ? 0.88
            : pulse.interpolate({ inputRange: [0, 1], outputRange: [0.48, 1] }),
          transform: [{
            translateY: motion.reducedMotion
              ? 0
              : pulse.interpolate({ inputRange: [0, 1], outputRange: [0, 3] }),
          }],
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Scroll to bottom of details"
        hitSlop={8}
        onPress={onPress}
        style={styles.detailsScrollCueButton}
      >
        <DownIcon size={15} color={theme.colors.neutralIcon} />
      </Pressable>
    </Animated.View>
  );
}

export function FoodDetailsPanel({ details }: { details: string }) {
  const theme = usePreviewTheme();
  const scrollRef = useRef<ScrollView | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [contentHeight, setContentHeight] = useState(0);
  const [hasMoreBelow, setHasMoreBelow] = useState(false);
  const hasMoreBelowRef = useRef(false);
  const scrollOffsetRef = useRef(0);
  const ToggleIcon = expanded ? previewIcons.detailMinimize : previewIcons.detailMaximize;

  const updateHasMoreBelow = useCallback((offset: number, nextContentHeight = contentHeight) => {
    const nextHasMore = expanded
      && nextContentHeight > DETAILS_MAXIMIZED_HEIGHT + 2
      && offset + DETAILS_MAXIMIZED_HEIGHT < nextContentHeight - 3;
    if (hasMoreBelowRef.current === nextHasMore) return;
    hasMoreBelowRef.current = nextHasMore;
    setHasMoreBelow(nextHasMore);
  }, [contentHeight, expanded]);

  useEffect(() => {
    setExpanded(false);
    scrollOffsetRef.current = 0;
    hasMoreBelowRef.current = false;
    setHasMoreBelow(false);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [details]);

  useEffect(() => {
    if (expanded) {
      requestAnimationFrame(() => updateHasMoreBelow(scrollOffsetRef.current));
      return;
    }
    scrollOffsetRef.current = 0;
    hasMoreBelowRef.current = false;
    setHasMoreBelow(false);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [expanded, updateHasMoreBelow]);

  return (
    <View style={[styles.detailsPanel, { backgroundColor: theme.colors.surfaceNeutral }]}>
      <View style={styles.detailsHeader}>
        <PreviewText variant="label">Details</PreviewText>
        <IconButton
          label={expanded ? 'Minimize details' : 'Maximize details'}
          size={32}
          onPress={() => setExpanded((current) => !current)}
          icon={<ToggleIcon size={16} color={theme.colors.neutralIcon} />}
        />
      </View>

      <View style={styles.detailsViewport}>
        <View style={styles.detailsCollapsedSpace} />
        <MeasuredReveal visible={expanded}>
          <View style={styles.detailsExpansionSpace} />
        </MeasuredReveal>

        <ScrollView
          ref={scrollRef}
          nestedScrollEnabled
          directionalLockEnabled
          scrollEnabled={expanded}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={expanded && contentHeight > DETAILS_MAXIMIZED_HEIGHT + 2}
          scrollEventThrottle={16}
          style={[
            StyleSheet.absoluteFill,
            styles.detailsScrollSurface,
            Platform.OS === 'web' ? ({ touchAction: 'pan-y', overscrollBehavior: 'contain' } as any) : null,
          ]}
          contentContainerStyle={styles.detailsScrollContent}
          onContentSizeChange={(_width, height) => {
            setContentHeight(height);
            updateHasMoreBelow(scrollOffsetRef.current, height);
          }}
          onScroll={(event) => {
            const nextOffset = event.nativeEvent.contentOffset.y;
            scrollOffsetRef.current = nextOffset;
            updateHasMoreBelow(nextOffset);
          }}
        >
          <PreviewText variant="detail" tone="muted" style={styles.detailsText}>{details}</PreviewText>
        </ScrollView>

        <DetailsScrollCue
          visible={hasMoreBelow}
          onPress={() => {
            const targetY = Math.max(0, contentHeight - DETAILS_MAXIMIZED_HEIGHT);
            requestAnimationFrame(() => scrollRef.current?.scrollTo({ y: targetY, animated: true }));
          }}
        />
      </View>
    </View>
  );
}

export function formatFoodLoggedTimestamp(timestamp: string) {
  const date = new Date(timestamp);
  const day = String(date.getUTCDate()).padStart(2, '0');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[date.getUTCMonth()] || '';
  const year = String(date.getUTCFullYear()).slice(-2);
  const time = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'UTC',
  });

  return `${day}-${month}-${year} ${time}`;
}

export function formatFoodServingQuantity(value = 1) {
  const safeValue = Number.isFinite(value) && value > 0 ? value : 1;
  const amount = Number.isInteger(safeValue) ? safeValue.toFixed(0) : safeValue.toFixed(2).replace(/0$/, '');
  return `${amount} ${safeValue === 1 ? 'serving' : 'servings'}`;
}

type SupportedFoodServingUnit = 'g' | 'pc';

type SupportedFoodServingMeasure = {
  amount: number;
  unit: SupportedFoodServingUnit;
};

function formatNumber(value: number) {
  return Number.isInteger(value) ? value.toFixed(0) : value.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
}

function parseServingMeasure(serving: string): SupportedFoodServingMeasure | null {
  const match = serving.trim().match(/^(\d+(?:\.\d+)?)\s*(g|pc|pcs|piece|pieces)$/i);
  if (!match) return null;
  const rawUnit = match[2].toLowerCase();
  return {
    amount: Number(match[1]),
    unit: rawUnit === 'g' ? 'g' : 'pc',
  };
}

function formatServingAmount(amount: number, unit: SupportedFoodServingUnit) {
  const value = formatNumber(amount);
  if (unit === 'g') return `${value}g`;
  return `${value}${Math.abs(amount - 1) < 0.0001 ? 'pc' : 'pcs'}`;
}

export function getFoodServingStep(serving: string) {
  return parseServingMeasure(serving)?.unit === 'pc' ? 1 : 0.25;
}

export function formatFoodPerServing(serving: string) {
  const parsed = parseServingMeasure(serving);
  if (!parsed) return '1pc/serving';
  return `${formatServingAmount(parsed.amount, parsed.unit)}/serving`;
}

export function formatLoggedFoodServing(perServing: string, servings = 1) {
  const safeServings = Number.isFinite(servings) && servings > 0 ? servings : 1;
  const parsed = parseServingMeasure(perServing) || { amount: 1, unit: 'pc' as const };
  const totalAmount = parsed.amount * safeServings;
  return `${formatServingAmount(totalAmount, parsed.unit)} (${formatServingAmount(parsed.amount, parsed.unit)}/serving)`;
}

export function buildFoodFullDetails({
  name,
  description,
  servingSummary,
  nutrition,
}: {
  name: string;
  description?: string;
  servingSummary: string;
  nutrition: FoodNutritionValues;
}) {
  const identity = description?.trim() ? `${name.trim()} (${description.trim()})` : name.trim();
  return `${identity}. Serving: ${servingSummary}. Nutrition provides ${nutrition.calories.toLocaleString()} kcal, ${nutrition.proteinG} g protein, ${nutrition.carbsG} g carbs, and ${nutrition.fatG} g fat.`;
}

const styles = StyleSheet.create({
  summary: { flexDirection: 'row', alignItems: 'flex-start', gap: previewSpacing.sm },
  summaryCopy: { flex: 1, minWidth: 0, justifyContent: 'flex-start', gap: 3 },
  detailMetaRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, minWidth: 0 },
  detailMetaIcon: { width: 14, height: 15, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  detailMetaValue: { flex: 1, minWidth: 0 },
  detailMetaText: { fontSize: 12, lineHeight: 15 },
  billboardViewport: { width: '100%', overflow: 'hidden', position: 'relative' },
  billboardMeasure: { position: 'absolute', top: 0, left: 0, right: 0, opacity: 0 },
  billboardHorizontalTrack: { flexDirection: 'row', alignItems: 'flex-start', flexWrap: 'nowrap' },
  billboardVerticalTrack: { width: '100%' },
  billboardHorizontalCopy: { flexShrink: 0 },
  billboardVerticalCopy: { width: '100%' },
  foodName: { fontSize: 16, lineHeight: 20, fontWeight: '700' },
  contextText: { minHeight: 14, justifyContent: 'center' },
  detailsPanel: { borderRadius: previewRadii.xl, padding: previewSpacing.sm, gap: previewSpacing.xs, position: 'relative' },
  detailsHeader: { minHeight: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: previewSpacing.xs },
  detailsViewport: { position: 'relative', overflow: 'hidden' },
  detailsCollapsedSpace: { height: DETAILS_COLLAPSED_HEIGHT },
  detailsExpansionSpace: { height: DETAILS_EXPANSION_HEIGHT },
  detailsScrollSurface: { zIndex: 1 },
  detailsScrollContent: { paddingBottom: 28 },
  detailsText: { lineHeight: DETAILS_LINE_HEIGHT },
  detailsScrollCue: {
    position: 'absolute',
    left: '50%',
    marginLeft: -14,
    bottom: 3,
    zIndex: 3,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailsScrollCueButton: { width: '100%', height: '100%', borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
