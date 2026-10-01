import { useMemo, useRef, useState, type ReactNode } from 'react';
import { PanResponder, Platform, ScrollView, StyleSheet, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import { previewHomeHeroGeometry, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';

export function HeroCarousel({ pages, accessibilityLabel = 'Today hero carousel' }: { pages: readonly ReactNode[]; accessibilityLabel?: string }) {
  const theme = usePreviewTheme();
  const { width } = useWindowDimensions();
  const [pageWidth, setPageWidth] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const dragOrigin = useRef(0);
  const heroHeight = width >= previewHomeHeroGeometry.breakpoint ? previewHomeHeroGeometry.wideHeight : previewHomeHeroGeometry.compactHeight;

  const goToPage = (index: number, animated = true) => {
    if (!pageWidth) return;
    const next = Math.max(0, Math.min(pages.length - 1, index));
    setActiveIndex(next);
    scrollRef.current?.scrollTo({ x: next * pageWidth, y: 0, animated });
  };

  const webPanResponder = useMemo(() => Platform.OS !== 'web' ? null : PanResponder.create({
    onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 6 && Math.abs(gesture.dx) > Math.abs(gesture.dy),
    onPanResponderGrant: () => {
      dragOrigin.current = activeIndex * pageWidth;
    },
    onPanResponderMove: (_, gesture) => {
      if (!pageWidth) return;
      const maxOffset = Math.max(0, (pages.length - 1) * pageWidth);
      const x = Math.max(0, Math.min(maxOffset, dragOrigin.current - gesture.dx));
      scrollRef.current?.scrollTo({ x, y: 0, animated: false });
    },
    onPanResponderRelease: (_, gesture) => {
      if (!pageWidth) return;
      const rawOffset = dragOrigin.current - gesture.dx;
      const velocityBias = gesture.vx < -0.18 ? pageWidth * 0.25 : gesture.vx > 0.18 ? -pageWidth * 0.25 : 0;
      goToPage(Math.round((rawOffset + velocityBias) / pageWidth), true);
    },
    onPanResponderTerminate: () => goToPage(activeIndex, true),
  }), [activeIndex, pageWidth, pages.length]);

  const handleMomentumEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!pageWidth) return;
    const next = Math.max(0, Math.min(pages.length - 1, Math.round(event.nativeEvent.contentOffset.x / pageWidth)));
    setActiveIndex(next);
  };

  return (
    <View
      accessibilityLabel={accessibilityLabel}
      style={[styles.root, { minHeight: heroHeight + 22 }]}
      onLayout={(event) => setPageWidth(Math.max(1, Math.round(event.nativeEvent.layout.width)))}
      {...(webPanResponder?.panHandlers || {})}
    >
      {pageWidth > 0 ? (
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          snapToInterval={pageWidth}
          decelerationRate="fast"
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handleMomentumEnd}
          scrollEventThrottle={16}
          style={{ height: heroHeight }}
        >
          {pages.map((page, index) => (
            <View key={index} style={{ width: pageWidth, height: heroHeight }}>{page}</View>
          ))}
        </ScrollView>
      ) : null}
      <View style={styles.dots}>
        {pages.map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              { backgroundColor: index === activeIndex ? theme.accent.foreground : theme.colors.divider },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: '100%' },
  dots: { minHeight: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: previewSpacing.xxs },
  dot: { width: 7, height: 7, borderRadius: 4 },
});