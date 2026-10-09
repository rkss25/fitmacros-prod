import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { resolveHeroPageIndex, resolveHeroPageTarget } from '../foundation/carouselPaging';
import { usePreviewViewport } from '../interaction/viewport/PreviewViewportProvider';
import { previewAuthenticatedSectionGeometry, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import type { PreviewFoodTemplate, PreviewQuickLogActionState } from '../state/types';
import { CircularActionButton } from './Button';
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
  const Previous = previewIcons.previous;
  const Next = previewIcons.next;
  const scrollRef = useRef<ScrollView>(null);
  const [viewportWidth, setViewportWidth] = useState(0);
  const [activePage, setActivePage] = useState(0);
  const { width: screenWidth } = usePreviewViewport().layout;
  const cardStep = 120 + previewSpacing.xs;
  const pageCount = viewportWidth > 0 ? Math.max(1, Math.ceil(Math.max(0, items.length * cardStep - previewSpacing.xs - viewportWidth) / cardStep) + 1) : 1;
  const showArrows = Platform.OS === 'web' && screenWidth >= 720 && pageCount > 1;
  const updatePage = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setActivePage(resolveHeroPageIndex(event.nativeEvent.contentOffset.x, cardStep, pageCount));
  }, [cardStep, pageCount]);
  const navigate = useCallback((requested: number) => {
    const next = resolveHeroPageTarget(requested, pageCount);
    scrollRef.current?.scrollTo({ x: next * cardStep, y: 0, animated: true });
    setActivePage(next);
  }, [cardStep, pageCount]);

  if (!items.length) return null;

  return (
    <PreviewSurface variant="primary" style={styles.section}>
      <SectionHeader title={title} icon={<TopPicksIcon size={19} color={theme.accent.foreground} />} />
      <View style={styles.sectionBody} onLayout={(event) => setViewportWidth(Math.round(event.nativeEvent.layout.width))}>
        <ScrollView
          ref={scrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carousel}
          decelerationRate="fast"
          snapToInterval={128}
          snapToAlignment="start"
          onScroll={updatePage}
          onMomentumScrollEnd={updatePage}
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
        {showArrows ? (
          <>
            <Pressable accessibilityRole="button" accessibilityLabel="Previous top pick" accessibilityState={{ disabled: activePage === 0 }} disabled={activePage === 0} onPress={() => navigate(activePage - 1)} style={[styles.carouselArrow, styles.carouselPrevious, activePage === 0 && styles.carouselArrowDisabled]}>
              <Previous size={20} color={theme.colors.neutralIcon} />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Next top pick" accessibilityState={{ disabled: activePage >= pageCount - 1 }} disabled={activePage >= pageCount - 1} onPress={() => navigate(activePage + 1)} style={[styles.carouselArrow, styles.carouselNext, activePage >= pageCount - 1 && styles.carouselArrowDisabled]}>
              <Next size={20} color={theme.colors.neutralIcon} />
            </Pressable>
          </>
        ) : null}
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
    <View style={styles.card}>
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
  sectionBody: {
    position: 'relative',
    paddingHorizontal: previewSpacing.md,
    paddingTop: previewAuthenticatedSectionGeometry.headerToContentGap,
    paddingBottom: previewSpacing.sm,
  },
  carousel: { gap: previewSpacing.xs, paddingRight: previewSpacing.sm, paddingBottom: 1 },
  carouselArrow: { position: 'absolute', top: 48, zIndex: 3, width: 36, height: 36, borderRadius: 18, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(0,0,0,0.12)' },
  carouselPrevious: { left: previewSpacing.md },
  carouselNext: { right: previewSpacing.md },
  carouselArrowDisabled: { opacity: 0.35 },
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
