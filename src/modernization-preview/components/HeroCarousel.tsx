import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

import { previewHomeHeroGeometry, previewSpacing } from '../foundation/tokens';
import { resolveHeroPageIndex, resolveHeroPageTarget } from '../foundation/carouselPaging';
import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewViewport } from '../interaction/viewport/PreviewViewportProvider';

const HERO_PAGE_SIDE_SPACE = 10;
const HERO_VERTICAL_SHADOW_SPACE = 14;
const DESKTOP_CAROUSEL_BREAKPOINT = 720;

/**
 * One shared carousel for native swipe, mobile web scroll-snap and desktop
 * buttons. The active page is always derived from actual scroll position.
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
  const scrollRef = useRef<ScrollView>(null);
  const [pageWidth, setPageWidth] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const heroHeight = width >= previewHomeHeroGeometry.breakpoint
    ? previewHomeHeroGeometry.wideHeight
    : previewHomeHeroGeometry.compactHeight;
  const heroViewportHeight = heroHeight + HERO_VERTICAL_SHADOW_SPACE * 2;
  const showDesktopArrows = Platform.OS === 'web'
    && width >= DESKTOP_CAROUSEL_BREAKPOINT
    && pages.length > 1;

  const goToPage = useCallback((requested: number) => {
    if (pageWidth <= 0 || pages.length < 1) return;
    const next = resolveHeroPageTarget(requested, pages.length);
    scrollRef.current?.scrollTo({ x: next * pageWidth, y: 0, animated: true });
    setActiveIndex(next);
  }, [pageWidth, pages.length]);

  const updateActivePage = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setActiveIndex(resolveHeroPageIndex(
      event.nativeEvent.contentOffset.x,
      pageWidth,
      pages.length,
    ));
  }, [pageWidth, pages.length]);

  useEffect(() => {
    if (pageWidth <= 0) return;
    const next = Math.min(Math.max(0, activeIndex), Math.max(0, pages.length - 1));
    scrollRef.current?.scrollTo({ x: next * pageWidth, y: 0, animated: false });
  }, [pageWidth, pages.length]);

  const Previous = previewIcons.previous;
  const Next = previewIcons.next;

  return (
    <View
      accessibilityLabel={accessibilityLabel}
      style={[styles.root, { minHeight: heroViewportHeight + 22 }]}
      onLayout={(event) => {
        const measured = Math.max(1, Math.round(event.nativeEvent.layout.width));
        setPageWidth((previous) => previous === measured ? previous : measured);
      }}
    >
      {pageWidth > 0 ? (
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          directionalLockEnabled
          nestedScrollEnabled
          decelerationRate="fast"
          bounces={false}
          overScrollMode="never"
          showsHorizontalScrollIndicator={false}
          onScroll={updateActivePage}
          onMomentumScrollEnd={updateActivePage}
          onScrollEndDrag={updateActivePage}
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

      {showDesktopArrows && pageWidth > 0 ? (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Previous hero card"
            accessibilityState={{ disabled: activeIndex === 0 }}
            disabled={activeIndex === 0}
            onPress={() => goToPage(activeIndex - 1)}
            style={[
              styles.arrow,
              styles.previousArrow,
              { backgroundColor: theme.colors.surfaceRaised, top: HERO_VERTICAL_SHADOW_SPACE + heroHeight / 2 - 22 },
              activeIndex === 0 && styles.arrowDisabled,
            ]}
          >
            <Previous size={21} color={theme.colors.neutralIcon} strokeWidth={2} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next hero card"
            accessibilityState={{ disabled: activeIndex >= pages.length - 1 }}
            disabled={activeIndex >= pages.length - 1}
            onPress={() => goToPage(activeIndex + 1)}
            style={[
              styles.arrow,
              styles.nextArrow,
              { backgroundColor: theme.colors.surfaceRaised, top: HERO_VERTICAL_SHADOW_SPACE + heroHeight / 2 - 22 },
              activeIndex >= pages.length - 1 && styles.arrowDisabled,
            ]}
          >
            <Next size={21} color={theme.colors.neutralIcon} strokeWidth={2} />
          </Pressable>
        </>
      ) : null}

      <View style={styles.dots}>
        {pages.map((_, index) => (
          <Pressable
            key={index}
            accessibilityRole="button"
            accessibilityLabel={`Go to hero card ${index + 1}`}
            accessibilityState={{ selected: index === activeIndex }}
            onPress={() => goToPage(index)}
            style={styles.dotButton}
          >
            <View
              style={[
                styles.dot,
                { backgroundColor: index === activeIndex ? theme.accent.foreground : theme.colors.divider },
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
  pageVisual: { flex: 1, marginHorizontal: -HERO_PAGE_SIDE_SPACE },
  dots: {
    minHeight: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: previewSpacing.xxs,
  },
  dotButton: { width: 25, height: 22, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 7, height: 7, borderRadius: 4 },
  arrow: {
    position: 'absolute',
    zIndex: 2,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(0,0,0,0.09)',
  },
  previousArrow: { left: previewSpacing.sm },
  nextArrow: { right: previewSpacing.sm },
  arrowDisabled: { opacity: 0.35 },
});
