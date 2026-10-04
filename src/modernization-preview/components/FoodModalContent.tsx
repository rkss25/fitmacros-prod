import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type StyleProp, type TextStyle } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { usePreviewMotion } from '../foundation/motion';
import { previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { MetricBox, MetricBoxRow } from './AppPatterns';
import { PreviewText } from './PreviewText';
import { FoodThumbnail } from './Records';

export type FoodNutritionValues = {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
};

function AutoRevealText({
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
  const scrollRef = useRef<ScrollView>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [viewportSize, setViewportSize] = useState(0);
  const [contentSize, setContentSize] = useState(0);
  const horizontal = axis === 'horizontal';
  const overflow = contentSize > viewportSize + 2;

  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    scrollRef.current?.scrollTo({ x: 0, y: 0, animated: false });
    if (!overflow || motion.reducedMotion) return undefined;

    let cancelled = false;
    const maxOffset = Math.max(0, contentSize - viewportSize);
    const travelDelay = Math.max(1300, Math.min(3600, 1300 + maxOffset * 14));

    const schedule = (towardEnd: boolean) => {
      timerRef.current = setTimeout(() => {
        if (cancelled) return;
        scrollRef.current?.scrollTo({
          x: horizontal && towardEnd ? maxOffset : 0,
          y: !horizontal && towardEnd ? maxOffset : 0,
          animated: true,
        });
        timerRef.current = setTimeout(() => {
          if (!cancelled) schedule(!towardEnd);
        }, travelDelay);
      }, 1100);
    };

    schedule(true);
    return () => {
      cancelled = true;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [contentSize, horizontal, motion.reducedMotion, overflow, viewportSize]);

  if (motion.reducedMotion) {
    return (
      <PreviewText variant={variant} tone={tone} numberOfLines={visibleLines} style={style}>
        {children}
      </PreviewText>
    );
  }

  const maximumViewportSize = lineHeight * visibleLines;
  const resolvedViewportSize = horizontal
    ? lineHeight
    : Math.min(maximumViewportSize, Math.max(lineHeight, contentSize || lineHeight));

  return (
    <ScrollView
      ref={scrollRef}
      horizontal={horizontal}
      scrollEnabled={false}
      nestedScrollEnabled={false}
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
      onLayout={(event) => setViewportSize(horizontal ? event.nativeEvent.layout.width : event.nativeEvent.layout.height)}
      onContentSizeChange={(width, height) => setContentSize(horizontal ? width : height)}
      style={[
        horizontal ? styles.horizontalReveal : styles.verticalReveal,
        { height: resolvedViewportSize },
      ]}
      contentContainerStyle={horizontal ? styles.horizontalRevealContent : undefined}
    >
      <PreviewText
        variant={variant}
        tone={tone}
        numberOfLines={horizontal ? 1 : undefined}
        style={style}
      >
        {children}
      </PreviewText>
    </ScrollView>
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
  presentation = 'centered',
}: {
  foodId?: string;
  name: string;
  description?: string;
  photoAttached?: boolean;
  photoSize?: number;
  servingText?: string;
  timestampText?: string;
  contextText?: ReactNode;
  presentation?: 'centered' | 'details';
}) {
  const theme = usePreviewTheme();
  const detailsPresentation = presentation === 'details';
  const DescriptionIcon = previewIcons.foodDescription;
  const ServingIcon = previewIcons.foodServing;
  const TimestampIcon = previewIcons.foodTimestamp;

  return (
    <View style={[styles.summary, detailsPresentation && styles.summaryDetails]}>
      <FoodThumbnail foodId={foodId} label={name} size={photoSize} photoAttached={photoAttached} />
      <View style={[styles.summaryCopy, detailsPresentation && styles.summaryCopyDetails]}>
        <AutoRevealText axis="horizontal" visibleLines={1} lineHeight={20} variant="label" style={styles.foodName}>
          {name}
        </AutoRevealText>

        {detailsPresentation ? (
          <>
            {description ? (
              <FoodDetailMetaRow icon={<DescriptionIcon size={13} color={theme.colors.textMuted} />}>
                <AutoRevealText axis="vertical" visibleLines={2} lineHeight={15} variant="caption" tone="muted" style={styles.detailMetaText}>
                  {description}
                </AutoRevealText>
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
          </>
        ) : (
          <>
            {description ? (
              <AutoRevealText axis="vertical" visibleLines={2} lineHeight={15} variant="caption" tone="muted" style={styles.description}>
                {description}
              </AutoRevealText>
            ) : null}
            {servingText ? (
              <PreviewText variant="caption" tone="muted" numberOfLines={1} style={styles.servingText}>
                {servingText}
              </PreviewText>
            ) : null}
          </>
        )}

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

export function FoodDetailsPanel({ details }: { details: string }) {
  const theme = usePreviewTheme();
  const [expanded, setExpanded] = useState(false);
  const [lineCount, setLineCount] = useState(0);

  useEffect(() => {
    setExpanded(false);
    setLineCount(0);
  }, [details]);

  const hasMore = lineCount > DETAILS_COLLAPSED_LINES;
  const needsExpandedScroll = lineCount > DETAILS_EXPANDED_LINES;

  return (
    <View style={[styles.detailsPanel, { backgroundColor: theme.colors.surfaceNeutral }]}>
      <PreviewText variant="label">Details</PreviewText>

      {expanded && needsExpandedScroll ? (
        <ScrollView
          nestedScrollEnabled
          showsVerticalScrollIndicator
          style={styles.detailsExpandedScroll}
        >
          <PreviewText variant="detail" tone="muted" style={styles.detailsText}>{details}</PreviewText>
        </ScrollView>
      ) : (
        <View style={!expanded ? styles.detailsCollapsedViewport : styles.detailsExpandedViewport}>
          <PreviewText
            variant="detail"
            tone="muted"
            style={styles.detailsText}
            onTextLayout={(event) => setLineCount(event.nativeEvent.lines.length)}
          >
            {details}
          </PreviewText>
        </View>
      )}

      {hasMore ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={expanded ? 'Show less food details' : 'Read more food details'}
          onPress={() => setExpanded((current) => !current)}
          hitSlop={4}
          style={({ pressed }) => [styles.detailsReadAction, pressed && { opacity: 0.7 }]}
        >
          <PreviewText variant="caption" tone="accent" style={styles.detailsReadActionText}>
            {expanded ? 'read less' : '… read more'}
          </PreviewText>
        </Pressable>
      ) : null}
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

function formatNumber(value: number) {
  return Number.isInteger(value) ? value.toFixed(0) : value.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
}

function pluralizeServingUnit(unit: string, amount: number) {
  if (Math.abs(amount - 1) < 0.0001) return unit;
  const normalized = unit.toLowerCase();
  const plurals: Record<string, string> = {
    piece: 'pieces',
    slice: 'slices',
    cup: 'cups',
    bowl: 'bowls',
    sandwich: 'sandwiches',
    egg: 'eggs',
  };
  return plurals[normalized] || unit;
}

function parseServingMeasure(serving: string) {
  const match = serving.trim().match(/^(\d+(?:\.\d+)?)\s*(g|kg|mg|ml|l|oz|lb|piece|pieces|slice|slices|cup|cups|bowl|bowls|sandwich|sandwiches|egg|eggs)$/i);
  if (!match) return null;
  return { amount: Number(match[1]), unit: match[2] };
}

export function formatFoodPerServing(serving: string) {
  const normalized = serving.trim() || '1 serving';
  return /serving/i.test(normalized) ? normalized : `${normalized}/serving`;
}

export function formatLoggedFoodServing(perServing: string, servings = 1) {
  const safeServings = Number.isFinite(servings) && servings > 0 ? servings : 1;
  if (/serving/i.test(perServing)) return formatFoodServingQuantity(safeServings);

  const parsed = parseServingMeasure(perServing);
  if (!parsed) {
    return safeServings === 1
      ? `${perServing} (${formatFoodPerServing(perServing)})`
      : `${formatFoodServingQuantity(safeServings)} (${formatFoodPerServing(perServing)})`;
  }

  const totalAmount = parsed.amount * safeServings;
  const totalUnit = pluralizeServingUnit(parsed.unit, totalAmount);
  return `${formatNumber(totalAmount)} ${totalUnit} (${formatNumber(parsed.amount)} ${parsed.unit}/serving)`;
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
  summary: { flexDirection: 'row', alignItems: 'center', gap: previewSpacing.sm },
  summaryDetails: { alignItems: 'flex-start' },
  summaryCopy: { flex: 1, minWidth: 0, justifyContent: 'center', gap: 2 },
  summaryCopyDetails: { justifyContent: 'flex-start', gap: 3 },
  detailMetaRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, minWidth: 0 },
  detailMetaIcon: { width: 14, height: 15, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  detailMetaValue: { flex: 1, minWidth: 0 },
  detailMetaText: { fontSize: 12, lineHeight: 15 },
  horizontalReveal: { width: '100%', overflow: 'hidden' },
  horizontalRevealContent: { flexGrow: 0, paddingRight: previewSpacing.sm },
  verticalReveal: { width: '100%', overflow: 'hidden' },
  foodName: { fontSize: 16, lineHeight: 20, fontWeight: '700' },
  description: { fontSize: 12, lineHeight: 15 },
  servingText: { fontSize: 11, lineHeight: 14, paddingTop: 1 },
  contextText: { minHeight: 14, justifyContent: 'center' },
  detailsPanel: { borderRadius: previewRadii.xl, padding: previewSpacing.sm, gap: previewSpacing.xs, position: 'relative' },
  detailsCollapsedViewport: { maxHeight: DETAILS_LINE_HEIGHT * DETAILS_COLLAPSED_LINES, overflow: 'hidden' },
  detailsExpandedViewport: { maxHeight: DETAILS_LINE_HEIGHT * DETAILS_EXPANDED_LINES },
  detailsExpandedScroll: { maxHeight: DETAILS_LINE_HEIGHT * DETAILS_EXPANDED_LINES },
  detailsText: { lineHeight: DETAILS_LINE_HEIGHT },
  detailsReadAction: { alignSelf: 'flex-end', minHeight: 24, justifyContent: 'center', paddingHorizontal: 2 },
  detailsReadActionText: { fontSize: 11, lineHeight: 14, fontWeight: '700' },
});
