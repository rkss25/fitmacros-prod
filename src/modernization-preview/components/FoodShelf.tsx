import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { usePreviewViewport } from '../interaction/viewport/PreviewViewportProvider';
import { usePreviewCarouselNavigation } from '../interaction/scroll/usePreviewCarouselNavigation';
import { previewAuthenticatedSectionGeometry, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import type { PreviewFoodTemplate, PreviewQuickLogActionState } from '../state/types';
import { CircularActionButton } from './Button';
import { CarouselArrowControls } from './CarouselArrowControls';
import { SectionHeader } from './Cards';
import { PreviewSurface } from './PreviewSurface';
import { FoodThumbnail } from './Records';

export function FoodLogActionButton({
  food,
  actionKey,
  actionState,
  onPress,
  size = 30,
}: {
  food: PreviewFoodTemplate;
  actionKey: string;
  actionState?: PreviewQuickLogActionState;
  onPress: () => void;
  size?: number;
}) {
  const Increase = previewIcons.increase;
  const Check = previewIcons.check;
  const ErrorIcon = previewIcons.close;
  const status = actionState?.templateId === food.id && actionState.actionKey === actionKey ? actionState.status : null;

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
        tone="accent"
        size={size}
        icon={<Check size={Math.max(16, Math.round(size * 0.56))} color="#FFFFFF" />}
      />
    );
  }

  if (status === 'error') {
    return (
      <CircularActionButton
        label={`${food.name} could not be logged`}
        disabled
        tone="accent"
        size={size}
        icon={<ErrorIcon size={Math.max(16, Math.round(size * 0.56))} color="#FFFFFF" strokeWidth={2.4} />}
      />
    );
  }

  return (
    <CircularActionButton
      label={`Log ${food.name}`}
      tone="accent"
      size={size}
      onPress={onPress}
      icon={<Increase size={Math.max(16, Math.round(size * 0.56))} color="#FFFFFF" strokeWidth={2.3} />}
    />
  );
}

export function FoodShelfCarousel({
  title = 'Top Picks',
  items,
  actionState,
  onLog,
  onOpenDetails,
}: {
  title?: string;
  items: readonly PreviewFoodTemplate[];
  actionState?: PreviewQuickLogActionState;
  onLog: (food: PreviewFoodTemplate, actionKey: string) => void;
  onOpenDetails?: (food: PreviewFoodTemplate) => void;
}) {
  const theme = usePreviewTheme();
  const TopPicksIcon = previewIcons.topPicks;
  const { width: screenWidth } = usePreviewViewport().layout;
  const cardStep = 120 + previewSpacing.xs;
  const navigation = usePreviewCarouselNavigation({
    step: cardStep,
    contentWidthFallback: items.length * 120
      + Math.max(0, items.length - 1) * previewSpacing.xs
      + previewSpacing.sm,
    wheelEnabled: Platform.OS === 'web',
  });
  const showDesktopArrows = Platform.OS === 'web'
    && screenWidth >= 720
    && navigation.pageCount > 1;

  if (!items.length) return null;

  return (
    <PreviewSurface variant="primary" style={[styles.section, showDesktopArrows && styles.webEdgeOverlap]}>
      <SectionHeader title={title} icon={<TopPicksIcon size={19} color={theme.accent.foreground} />} />
      <View style={styles.sectionBody}>
        <ScrollView
          ref={navigation.scrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carousel}
          decelerationRate="fast"
          snapToInterval={128}
          snapToAlignment="start"
          onLayout={navigation.onViewportLayout}
          onContentSizeChange={navigation.onContentSizeChange}
          onScroll={navigation.onScroll}
          onMomentumScrollEnd={navigation.onScroll}
          onScrollEndDrag={navigation.onScroll}
          scrollEventThrottle={16}
          style={Platform.OS === 'web' ? ({ scrollSnapType: 'x proximity' } as any) : undefined}
        >
          {items.map((food) => (
            <FoodShelfCard
              key={food.id}
              food={food}
              actionKey={`top-picks:${food.id}`}
              actionState={actionState}
              onLog={() => onLog(food, `top-picks:${food.id}`)}
              onOpenDetails={onOpenDetails ? () => onOpenDetails(food) : undefined}
            />
          ))}
        </ScrollView>
        <CarouselArrowControls
          visible={showDesktopArrows}
          previousEnabled={navigation.canPrevious}
          nextEnabled={navigation.canNext}
          onPrevious={() => navigation.goToPage(navigation.activePage - 1)}
          onNext={() => navigation.goToPage(navigation.activePage + 1)}
          name="top pick"
          size={36}
          inset={previewSpacing.md}
          edgeOverlap={showDesktopArrows}
          top={previewAuthenticatedSectionGeometry.headerToContentGap + 60 - 18}
        />
      </View>
    </PreviewSurface>
  );
}

export function FoodShelfCard({
  food,
  actionKey,
  actionState,
  onLog,
  onOpenDetails,
}: {
  food: PreviewFoodTemplate;
  actionKey: string;
  actionState?: PreviewQuickLogActionState;
  onLog: () => void;
  onOpenDetails?: () => void;
}) {
  return (
    <View style={[styles.card, Platform.OS === 'web' && ({ scrollSnapAlign: 'start' } as any)]}>
      {onOpenDetails ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`View details for ${food.name}`}
          onPress={onOpenDetails}
          style={({ pressed }) => [styles.photoAction, pressed && { opacity: 0.92 }]}
        >
          <FoodThumbnail foodId={food.id} label={food.name} size={120} photoAttached={food.photoAttached} />
        </Pressable>
      ) : <FoodThumbnail foodId={food.id} label={food.name} size={120} photoAttached={food.photoAttached} />}
      <View style={styles.addAction}>
        <FoodLogActionButton food={food} actionKey={actionKey} actionState={actionState} onPress={onLog} size={32} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    width: '100%',
    overflow: 'hidden',
  },
  // Keep card scrolling clipped by its ScrollView, but allow desktop web
  // navigation buttons to straddle the outer section edges.
  webEdgeOverlap: { overflow: 'visible' },
  sectionBody: {
    position: 'relative',
    paddingHorizontal: previewSpacing.md,
    paddingTop: previewAuthenticatedSectionGeometry.headerToContentGap,
    paddingBottom: previewSpacing.sm,
  },
  carousel: { gap: previewSpacing.xs, paddingRight: previewSpacing.sm, paddingBottom: 1 },
  card: {
    width: 120,
    height: 120,
    position: 'relative',
  },
  photoAction: { width: 120, height: 120 },
  addAction: {
    position: 'absolute',
    zIndex: 2,
    right: 6,
    bottom: 6,
  },
});
