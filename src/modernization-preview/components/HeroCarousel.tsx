import { type ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { previewHomeHeroGeometry, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewViewport } from '../interaction/viewport/PreviewViewportProvider';
import { usePreviewCarouselNavigation } from '../interaction/scroll/usePreviewCarouselNavigation';
import { CarouselArrowControls } from './CarouselArrowControls';

const HERO_PAGE_SIDE_SPACE = 10;
const HERO_VERTICAL_SHADOW_SPACE = 14;
const DESKTOP_CAROUSEL_BREAKPOINT = 720;

/**
 * Full-page presentation of the canonical carousel scroll/navigation owner.
 * Top Picks consumes that same owner with card-step (rather than page) sizing.
 */
export function HeroCarousel({
  pages,
  accessibilityLabel = 'Today hero carousel',
}: {
  pages: readonly ReactNode[];
  accessibilityLabel?: string;
}) {
  const theme = usePreviewTheme();
  const { width } = usePreviewViewport().layout;
  const navigation = usePreviewCarouselNavigation({
    step: 'viewport',
    contentWidthFallback: (viewportWidth) => pages.length * viewportWidth,
  });
  const pageWidth = navigation.viewportWidth;
  const heroHeight = width >= previewHomeHeroGeometry.breakpoint
    ? previewHomeHeroGeometry.wideHeight
    : previewHomeHeroGeometry.compactHeight;
  const heroViewportHeight = heroHeight + HERO_VERTICAL_SHADOW_SPACE * 2;
  const showDesktopArrows = Platform.OS === 'web'
    && width >= DESKTOP_CAROUSEL_BREAKPOINT
    && navigation.pageCount > 1;

  return (
    <View
      accessibilityLabel={accessibilityLabel}
      style={[styles.root, showDesktopArrows && styles.webEdgeOverlap, { minHeight: heroViewportHeight + 22 }]}
      onLayout={navigation.onViewportLayout}
    >
      {pageWidth > 0 ? (
        <ScrollView
          ref={navigation.scrollRef}
          horizontal
          pagingEnabled
          directionalLockEnabled
          nestedScrollEnabled
          decelerationRate="fast"
          bounces={false}
          overScrollMode="never"
          showsHorizontalScrollIndicator={false}
          onContentSizeChange={navigation.onContentSizeChange}
          onScroll={navigation.onScroll}
          onMomentumScrollEnd={navigation.onScroll}
          onScrollEndDrag={navigation.onScroll}
          scrollEventThrottle={16}
          style={[
            { height: heroViewportHeight },
            Platform.OS === 'web' && ({ scrollSnapType: 'x mandatory' } as any),
          ]}
        >
          {pages.map((page, index) => (
            <View
              key={index}
              style={[
                {
                  width: pageWidth,
                  height: heroViewportHeight,
                  paddingHorizontal: HERO_PAGE_SIDE_SPACE,
                  paddingVertical: HERO_VERTICAL_SHADOW_SPACE,
                  overflow: 'hidden',
                },
                Platform.OS === 'web' && ({ scrollSnapAlign: 'start' } as any),
              ]}
            >
              <View style={styles.pageVisual}>{page}</View>
            </View>
          ))}
        </ScrollView>
      ) : null}

      <CarouselArrowControls
        visible={showDesktopArrows && pageWidth > 0}
        previousEnabled={navigation.canPrevious}
        nextEnabled={navigation.canNext}
        name="hero card"
        edgeOverlap={showDesktopArrows}
        centerY={HERO_VERTICAL_SHADOW_SPACE + heroHeight / 2}
        onPrevious={() => navigation.goToPage(navigation.activePage - 1)}
        onNext={() => navigation.goToPage(navigation.activePage + 1)}
      />

      <View style={styles.dots}>
        {pages.map((_, index) => (
          <Pressable
            key={index}
            accessibilityRole="button"
            accessibilityLabel={`Go to hero card ${index + 1}`}
            accessibilityState={{ selected: index === navigation.activePage }}
            onPress={() => navigation.goToPage(index)}
            hitSlop={{ top: 11, bottom: 11, left: 6, right: 6 }}
            style={styles.dotButton}
          >
            <View
              style={[
                styles.dot,
                { backgroundColor: index === navigation.activePage ? theme.accent.foreground : theme.colors.divider },
              ]}
            />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: '100%', position: 'relative', overflow: 'hidden' },
  // Desktop-only: the slide ScrollView still clips slides, while arrows can
  // extend half their diameter outside the visible hero card edges.
  webEdgeOverlap: { overflow: 'visible' },
  pageVisual: { flex: 1, marginHorizontal: -HERO_PAGE_SIDE_SPACE },
  dots: {
    minHeight: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: previewSpacing.xxs,
  },
  dotButton: { width: 12, height: 22, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 7, height: 7, borderRadius: 4 },
});
