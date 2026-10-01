import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import { previewHomeHeroGeometry, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';

const HERO_PAGE_GAP = 12;

export function HeroCarousel({ pages, accessibilityLabel = 'Today hero carousel' }: { pages: readonly ReactNode[]; accessibilityLabel?: string }) {
  const theme = usePreviewTheme();
  const { width } = useWindowDimensions();
  const [pageWidth, setPageWidth] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const heroHeight = width >= previewHomeHeroGeometry.breakpoint ? previewHomeHeroGeometry.wideHeight : previewHomeHeroGeometry.compactHeight;
  const snapDistance = pageWidth + HERO_PAGE_GAP;

  const handleMomentumEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!pageWidth) return;
    const next = Math.max(0, Math.min(pages.length - 1, Math.round(event.nativeEvent.contentOffset.x / snapDistance)));
    setActiveIndex(next);
  };

  return (
    <View
      accessibilityLabel={accessibilityLabel}
      style={[styles.root, { minHeight: heroHeight + 22 }]}
      onLayout={(event) => setPageWidth(Math.max(1, Math.round(event.nativeEvent.layout.width)))}
    >
      {pageWidth > 0 ? (
        <ScrollView
          horizontal
          snapToInterval={snapDistance}
          snapToAlignment="start"
          disableIntervalMomentum
          decelerationRate="fast"
          bounces={false}
          overScrollMode="never"
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handleMomentumEnd}
          scrollEventThrottle={16}
          style={{ height: heroHeight, overflow: 'hidden' }}
        >
          {pages.map((page, index) => (
            <View
              key={index}
              style={{
                width: pageWidth,
                height: heroHeight,
                marginRight: index < pages.length - 1 ? HERO_PAGE_GAP : 0,
              }}
            >
              {page}
            </View>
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
  root: { width: '100%', overflow: 'hidden' },
  dots: { minHeight: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: previewSpacing.xxs },
  dot: { width: 7, height: 7, borderRadius: 4 },
});
