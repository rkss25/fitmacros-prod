import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import { previewHomeHeroGeometry, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';

const HERO_PAGE_SIDE_SPACE = 10;
const HERO_VERTICAL_SHADOW_SPACE = 14;

export function HeroCarousel({ pages, accessibilityLabel = 'Today hero carousel' }: { pages: readonly ReactNode[]; accessibilityLabel?: string }) {
  const theme = usePreviewTheme();
  const { width } = useWindowDimensions();
  const [contentWidth, setContentWidth] = useState(0);
  const pageWidth = contentWidth > 0 ? contentWidth + HERO_PAGE_SIDE_SPACE * 2 : 0;
  const [activeIndex, setActiveIndex] = useState(0);
  const heroHeight = width >= previewHomeHeroGeometry.breakpoint ? previewHomeHeroGeometry.wideHeight : previewHomeHeroGeometry.compactHeight;
  const heroViewportHeight = heroHeight + HERO_VERTICAL_SHADOW_SPACE * 2;

  const updateActivePage = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!pageWidth) return;
    const next = Math.max(0, Math.min(pages.length - 1, Math.round(event.nativeEvent.contentOffset.x / pageWidth)));
    setActiveIndex(next);
  };

  return (
    <View
      accessibilityLabel={accessibilityLabel}
      style={[styles.root, { minHeight: heroViewportHeight + 22 }]}
      onLayout={(event) => setContentWidth(Math.max(1, Math.round(event.nativeEvent.layout.width)))}
    >
      {pageWidth > 0 ? (
        <View
          style={[
            styles.viewport,
            {
              width: pageWidth,
              marginLeft: -HERO_PAGE_SIDE_SPACE,
            },
          ]}
        >
          <ScrollView
            horizontal
            pagingEnabled
            directionalLockEnabled
            nestedScrollEnabled
            decelerationRate="fast"
            bounces={false}
            overScrollMode="never"
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={updateActivePage}
            onScrollEndDrag={updateActivePage}
            scrollEventThrottle={16}
            style={{ width: pageWidth, height: heroViewportHeight, overflow: 'hidden' }}
          >
            {pages.map((page, index) => (
              <View
                key={index}
                style={{
                  width: pageWidth,
                  height: heroViewportHeight,
                  paddingHorizontal: HERO_PAGE_SIDE_SPACE,
                  paddingVertical: HERO_VERTICAL_SHADOW_SPACE,
                }}
              >
                {page}
              </View>
            ))}
          </ScrollView>
        </View>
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
  root: { width: '100%', overflow: 'visible' },
  viewport: { overflow: 'hidden' },
  dots: { minHeight: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: previewSpacing.xxs },
  dot: { width: 7, height: 7, borderRadius: 4 },
});
