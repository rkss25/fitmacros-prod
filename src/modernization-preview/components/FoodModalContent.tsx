import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, View, type StyleProp, type TextStyle } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { resolvePreviewModalTextViewportHeights } from '../foundation/modalGeometry';
import { usePreviewMotion } from '../foundation/motion';
import { previewScrollJumpGeometry, previewSpacing, previewTypography } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { InsetSurface, MetricBox, MetricBoxRow } from './AppPatterns';
import { IconButton } from './Button';
import { FormControl } from './FormControl';
import { MeasuredReveal } from './Expandable';
import { ScrollJumpButton, hasScrollableOverflow, resolveScrollJumpDirection, type ScrollJumpDirection, type ScrollJumpMetrics } from './ScrollNavigation';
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
  variant: 'caption' | 'label' | 'itemTitle';
  tone?: 'primary' | 'muted';
  style?: StyleProp<TextStyle>;
}) {
  const motion = usePreviewMotion();
  const offset = useRef(new Animated.Value(0)).current;
  const animationRef = useRef<Animated.CompositeAnimation | null>(null);
  const animationStarterRef = useRef<(fromOffset: number) => void>(() => {});
  const currentOffsetRef = useRef(0);
  const pausedOffsetRef = useRef(0);
  const pausedRef = useRef(false);
  const [paused, setPaused] = useState(false);
  const [viewportSize, setViewportSize] = useState(0);
  const [contentSize, setContentSize] = useState(0);
  const horizontal = axis === 'horizontal';
  const maximumViewportSize = lineHeight * visibleLines;
  const verticalOverflow = !horizontal && contentSize > maximumViewportSize + 2;
  const resolvedViewportSize = horizontal
    ? lineHeight
    : verticalOverflow
      ? maximumViewportSize
      : Math.min(maximumViewportSize, Math.max(lineHeight, contentSize || lineHeight));
  const overflow = horizontal
    ? contentSize > viewportSize + 2
    : verticalOverflow;
  const repeatGap = horizontal ? 32 : lineHeight;
  const travelDistance = contentSize + repeatGap;

  useEffect(() => {
    const listenerId = offset.addListener(({ value }) => {
      currentOffsetRef.current = value;
    });
    return () => offset.removeListener(listenerId);
  }, [offset]);

  useEffect(() => {
    let cancelled = false;
    animationRef.current?.stop();
    offset.stopAnimation();
    offset.setValue(0);
    currentOffsetRef.current = 0;
    pausedOffsetRef.current = 0;
    pausedRef.current = false;
    setPaused(false);

    if (!overflow || motion.reducedMotion || contentSize <= 0 || viewportSize <= 0) {
      animationStarterRef.current = () => {};
      return undefined;
    }

    const speedPxPerSecond = horizontal ? 22 : 14;

    const runFrom = (fromOffset: number) => {
      if (cancelled || pausedRef.current) return;

      const clampedOffset = Math.min(0, Math.max(-travelDistance, fromOffset));
      const travelled = Math.min(travelDistance, Math.max(0, -clampedOffset));
      const remainingDistance = Math.max(1, travelDistance - travelled);
      const duration = Math.max(240, Math.round((remainingDistance / speedPxPerSecond) * 1000));

      offset.setValue(clampedOffset);
      const animation = Animated.timing(offset, {
        toValue: -travelDistance,
        duration,
        easing: Easing.linear,
        useNativeDriver: Platform.OS !== 'web',
      });
      animationRef.current = animation;

      animation.start(({ finished }) => {
        if (!finished || cancelled || pausedRef.current) return;
        offset.setValue(0);
        currentOffsetRef.current = 0;
        pausedOffsetRef.current = 0;
        runFrom(0);
      });
    };

    animationStarterRef.current = runFrom;
    runFrom(0);

    return () => {
      cancelled = true;
      animationRef.current?.stop();
      animationRef.current = null;
      animationStarterRef.current = () => {};
      offset.stopAnimation();
    };
  }, [children, contentSize, horizontal, motion.reducedMotion, offset, overflow, travelDistance, viewportSize]);

  const togglePaused = () => {
    if (!overflow || motion.reducedMotion) return;

    if (pausedRef.current) {
      pausedRef.current = false;
      setPaused(false);
      animationStarterRef.current(pausedOffsetRef.current);
      return;
    }

    animationRef.current?.stop();
    animationRef.current = null;
    offset.stopAnimation();
    pausedOffsetRef.current = currentOffsetRef.current;
    pausedRef.current = true;
    setPaused(true);
  };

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
      onLayout={(event) => setContentSize(Math.max(lineHeight, Math.ceil(event.nativeEvent.layout.height)))}
    >
      {children}
    </PreviewText>
  );

  const copyFrameStyle = horizontal
    ? [styles.billboardHorizontalFrame, { width: travelDistance }]
    : [styles.billboardVerticalFrame, { height: travelDistance }];

  return (
    <View style={styles.billboardRoot}>
      {measurement}
      <Pressable
        disabled={!overflow || motion.reducedMotion}
        accessibilityRole={overflow && !motion.reducedMotion ? 'button' : undefined}
        accessibilityLabel={overflow && !motion.reducedMotion
          ? paused
            ? 'Resume scrolling text'
            : 'Pause scrolling text'
          : undefined}
        hitSlop={6}
        onPress={(event) => {
          event.stopPropagation();
          togglePaused();
        }}
        style={[styles.billboardViewport, overflow && styles.billboardInteractive, { height: resolvedViewportSize }]}
        onLayout={(event) => setViewportSize(horizontal ? event.nativeEvent.layout.width : event.nativeEvent.layout.height)}
      >
        {overflow && !motion.reducedMotion ? (
          <Animated.View
            pointerEvents="none"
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
                style={copyFrameStyle}
              >
                <PreviewText
                  variant={variant}
                  tone={tone}
                  numberOfLines={horizontal ? 1 : undefined}
                  ellipsizeMode={horizontal ? 'clip' : undefined}
                  style={[
                    style,
                    horizontal && { width: contentSize },
                    !horizontal && { height: contentSize, width: '100%' },
                  ]}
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
      </Pressable>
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
  imageUri,
  photoKind,
  barcode,
  photoSize = 82,
  servingText,
  timestampText,
  contextText,
}: {
  foodId?: string;
  name: string;
  description?: string;
  photoAttached?: boolean;
  imageUri?: string;
  photoKind?: 'captured' | 'barcode';
  barcode?: string;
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
      <FoodThumbnail foodId={foodId} label={name} size={photoSize} photoAttached={photoAttached} imageUri={imageUri} photoKind={photoKind} barcode={barcode} />
      <View style={styles.summaryCopy}>
        <BillboardText axis="vertical" visibleLines={2} lineHeight={previewTypography.lineHeight.itemTitle} variant="itemTitle">
          {name}
        </BillboardText>

        {description ? (
          <FoodDetailMetaRow icon={<DescriptionIcon size={13} color={theme.colors.textMuted} />}>
            <BillboardText axis="vertical" visibleLines={2} lineHeight={previewTypography.lineHeight.caption} variant="caption" tone="muted">
              {description}
            </BillboardText>
          </FoodDetailMetaRow>
        ) : null}

        {servingText ? (
          <FoodDetailMetaRow icon={<ServingIcon size={13} color={theme.colors.textMuted} />}>
            <PreviewText variant="caption" tone="muted" numberOfLines={1}>{servingText}</PreviewText>
          </FoodDetailMetaRow>
        ) : null}

        {timestampText ? (
          <FoodDetailMetaRow icon={<TimestampIcon size={13} color={theme.colors.textMuted} />}>
            <PreviewText variant="caption" tone="muted" numberOfLines={1}>{timestampText}</PreviewText>
          </FoodDetailMetaRow>
        ) : null}

        {contextText ? <View style={styles.contextText}>{contextText}</View> : null}
      </View>
    </View>
  );
}

export type FoodNutritionDraftField = 'calories' | 'proteinG' | 'carbsG' | 'fatG';
export type EditableFoodNutrition = {
  values: Record<FoodNutritionDraftField, string>;
  onChange: (field: FoodNutritionDraftField, value: string) => void;
};

export function FoodNutritionBoxes({ nutrition, editable }: { nutrition: FoodNutritionValues; editable?: EditableFoodNutrition }) {
  const theme = usePreviewTheme();
  const renderEditor = (field: FoodNutritionDraftField, label: string) => editable ? (
    <FormControl
      compact
      label={label}
      value={editable.values[field]}
      onChangeText={(value) => editable.onChange(field, value)}
      keyboardType="decimal-pad"
      selectTextOnFocus
      style={styles.nutritionEditableInput}
    />
  ) : undefined;
  return (
    <MetricBoxRow>
      <MetricBox value={nutrition.calories.toLocaleString()} unit="kcal" color={theme.metrics.calories} icon={<previewIcons.calories size={16} color={theme.metrics.calories} />} editor={renderEditor('calories', 'Calories')} />
      <MetricBox value={String(nutrition.proteinG)} unit="g" color={theme.metrics.protein} icon={<previewIcons.protein size={16} color={theme.metrics.protein} />} editor={renderEditor('proteinG', 'Protein')} />
      <MetricBox value={String(nutrition.carbsG)} unit="g" color={theme.metrics.carbs} icon={<previewIcons.carbs size={16} color={theme.metrics.carbs} />} editor={renderEditor('carbsG', 'Carbs')} />
      <MetricBox value={String(nutrition.fatG)} unit="g" color={theme.metrics.fats} icon={<previewIcons.fats size={16} color={theme.metrics.fats} />} editor={renderEditor('fatG', 'Fat')} />
    </MetricBoxRow>
  );
}

const DETAILS_LINE_HEIGHT = previewTypography.lineHeight.detail;
const DETAILS_COLLAPSED_LINES = 5;
const DETAILS_EXPANDED_LINES = 8;
const DETAILS_COLLAPSED_HEIGHT = DETAILS_LINE_HEIGHT * DETAILS_COLLAPSED_LINES;
const DETAILS_MAXIMIZED_HEIGHT = DETAILS_LINE_HEIGHT * DETAILS_EXPANDED_LINES;

export function FoodDetailsPanel({ details }: { details: string }) {
  const theme = usePreviewTheme();
  const scrollRef = useRef<ScrollView | null>(null);
  const metricsRef = useRef<ScrollJumpMetrics>({ offset: 0, viewportSize: 0, contentSize: 0 });
  const directionRef = useRef<ScrollJumpDirection>(null);
  const canExpandRef = useRef(false);
  const [expanded, setExpanded] = useState(false);
  const [jumpDirection, setJumpDirection] = useState<ScrollJumpDirection>(null);
  const [canExpand, setCanExpand] = useState(false);
  const [contentHeight, setContentHeight] = useState(DETAILS_LINE_HEIGHT);
  const { collapsedHeight, expandedHeight } = resolvePreviewModalTextViewportHeights(
    contentHeight,
    DETAILS_LINE_HEIGHT,
    DETAILS_COLLAPSED_HEIGHT,
    DETAILS_MAXIMIZED_HEIGHT,
  );
  const ToggleIcon = expanded ? previewIcons.detailMinimize : previewIcons.detailMaximize;

  const updateScrollMetrics = (patch: Partial<ScrollJumpMetrics>) => {
    const nextMetrics = { ...metricsRef.current, ...patch };
    metricsRef.current = nextMetrics;

    const nextCanExpand = hasScrollableOverflow({
      viewportSize: DETAILS_COLLAPSED_HEIGHT,
      contentSize: nextMetrics.contentSize,
    });
    if (canExpandRef.current !== nextCanExpand) {
      canExpandRef.current = nextCanExpand;
      setCanExpand(nextCanExpand);
    }

    const nextDirection = resolveScrollJumpDirection(nextMetrics);
    if (directionRef.current === nextDirection) return;
    directionRef.current = nextDirection;
    setJumpDirection(nextDirection);
  };

  useEffect(() => {
    setExpanded(false);
    canExpandRef.current = false;
    setCanExpand(false);
    setContentHeight(DETAILS_LINE_HEIGHT);
    metricsRef.current = { ...metricsRef.current, offset: 0, contentSize: 0 };
    directionRef.current = null;
    setJumpDirection(null);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [details]);

  return (
    <InsetSurface style={styles.detailsPanel}>
      <View style={styles.detailsHeader}>
        <PreviewText variant="label">Details</PreviewText>
        {expanded || canExpand ? (
          <IconButton
            label={expanded ? 'Minimize details' : 'Maximize details'}
            size={32}
            hitSlop={6}
            style={styles.detailsHeaderAction}
            onPress={() => setExpanded((current) => !current)}
            icon={<ToggleIcon size={16} color={theme.colors.neutralIcon} />}
          />
        ) : null}
      </View>

      <View style={styles.detailsViewport}>
        <MeasuredReveal
          visible={expanded}
          collapsedHeight={collapsedHeight}
          expandedHeight={expandedHeight}
          fill
        >
          <ScrollView
            ref={scrollRef}
            nestedScrollEnabled
            directionalLockEnabled
            scrollEnabled
            alwaysBounceVertical
            bounces
            overScrollMode="always"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            scrollEventThrottle={16}
            style={[
              styles.detailsScrollSurface,
              Platform.OS === 'web' ? ({ touchAction: 'pan-y', overscrollBehavior: 'contain' } as any) : null,
            ]}
            contentContainerStyle={jumpDirection ? styles.detailsScrollContentWithJump : undefined}
            onLayout={(event) => updateScrollMetrics({ viewportSize: event.nativeEvent.layout.height })}
            onContentSizeChange={(_width, height) => {
              setContentHeight((current) => current === Math.ceil(height) ? current : Math.ceil(height));
              updateScrollMetrics({ contentSize: height });
            }}
            onScroll={(event) => updateScrollMetrics({ offset: Math.max(0, event.nativeEvent.contentOffset.y) })}
          >
            <PreviewText variant="detail" tone="muted">{details}</PreviewText>
          </ScrollView>
        </MeasuredReveal>

        {jumpDirection ? (
          <View pointerEvents="box-none" style={styles.detailsJumpOverlay}>
            <ScrollJumpButton
              direction={jumpDirection}
              label={jumpDirection === 'down' ? 'Scroll to bottom of details' : 'Scroll to top of details'}
              onPress={() => {
                if (jumpDirection === 'down') {
                  scrollRef.current?.scrollToEnd({ animated: true });
                  return;
                }
                scrollRef.current?.scrollTo({ y: 0, animated: true });
              }}
            />
          </View>
        ) : null}
      </View>
    </InsetSurface>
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

export function resolveFoodPerServingLabel(
  loggedServing: string | undefined,
  templateServing: string | undefined,
  servings: number,
) {
  if (templateServing) return templateServing;
  if (!loggedServing) return '1 serving';
  if (servings !== 1 && loggedServing.includes('·')) {
    const base = loggedServing.split('·').pop()?.trim().replace(/ each$/, '');
    if (base) return base;
  }
  return loggedServing;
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
  nutritionEditableInput: { paddingHorizontal: 3, textAlign: 'center' },
  summary: { flexDirection: 'row', alignItems: 'flex-start', gap: previewSpacing.sm },
  summaryCopy: { flex: 1, minWidth: 0, justifyContent: 'flex-start', gap: previewSpacing.xxs },
  detailMetaRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, minWidth: 0 },
  detailMetaIcon: { width: 14, height: previewTypography.lineHeight.caption, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  detailMetaValue: { flex: 1, minWidth: 0 },
  billboardRoot: { width: '100%', position: 'relative' },
  billboardViewport: { width: '100%', overflow: 'hidden', position: 'relative' },
  billboardInteractive: { zIndex: 2 },
  billboardMeasure: { position: 'absolute', top: 0, left: 0, right: 0, opacity: 0, zIndex: -1 },
  billboardHorizontalTrack: { flexDirection: 'row', alignItems: 'flex-start', flexWrap: 'nowrap' },
  billboardVerticalTrack: { width: '100%' },
  billboardHorizontalFrame: { flexShrink: 0 },
  billboardVerticalFrame: { width: '100%', flexShrink: 0 },
  billboardHorizontalCopy: { flexShrink: 0 },
  billboardVerticalCopy: { width: '100%' },
  contextText: { minHeight: 14, justifyContent: 'center' },
  detailsPanel: { padding: previewSpacing.sm, gap: previewSpacing.xs, position: 'relative' },
  detailsHeader: { minHeight: previewTypography.lineHeight.label, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', position: 'relative' },
  detailsHeaderAction: { position: 'absolute', top: -6, right: -6 },
  detailsViewport: { position: 'relative', overflow: 'hidden' },
  detailsScrollSurface: { flex: 1 },
  detailsScrollContentWithJump: { paddingBottom: previewScrollJumpGeometry.visibleSize + previewSpacing.xs },
  detailsJumpOverlay: { position: 'absolute', left: 0, right: 0, bottom: previewSpacing.xxs, zIndex: 3, alignItems: 'center' },
});
