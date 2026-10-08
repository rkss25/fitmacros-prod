import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, View } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { usePreviewMotion } from '../foundation/motion';
import { previewScrollJumpGeometry } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import type { AuthenticatedScrollController } from './Shells';

export type ScrollJumpDirection = 'up' | 'down' | null;

export type ScrollJumpMetrics = {
  offset: number;
  viewportSize: number;
  contentSize: number;
};

const SCROLL_EDGE_EPSILON = 4;

export function hasScrollableOverflow({
  viewportSize,
  contentSize,
}: Pick<ScrollJumpMetrics, 'viewportSize' | 'contentSize'>) {
  return viewportSize > 0 && contentSize > viewportSize + SCROLL_EDGE_EPSILON;
}

export function resolveScrollJumpDirection({
  offset,
  viewportSize,
  contentSize,
}: ScrollJumpMetrics): ScrollJumpDirection {
  if (!hasScrollableOverflow({ viewportSize, contentSize })) return null;
  const atBottom = Math.max(0, offset) + viewportSize >= contentSize - SCROLL_EDGE_EPSILON;
  return atBottom ? 'up' : 'down';
}

export function ScrollJumpButton({
  direction,
  label,
  onPress,
  size = previewScrollJumpGeometry.visibleSize,
}: {
  direction: Exclude<ScrollJumpDirection, null>;
  label: string;
  onPress: () => void;
  size?: number;
}) {
  const theme = usePreviewTheme();
  const motion = usePreviewMotion();
  const animation = useRef(new Animated.Value(0)).current;
  const Icon = direction === 'up' ? previewIcons.scrollUp : previewIcons.scrollDown;

  useEffect(() => {
    animation.stopAnimation();
    animation.setValue(0);
    if (motion.reducedMotion) return undefined;

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(animation, {
          toValue: 1,
          duration: 520,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(animation, {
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
      animation.setValue(0);
    };
  }, [animation, motion.reducedMotion]);

  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: theme.colors.surfaceRaised,
          opacity: motion.reducedMotion
            ? 0.9
            : animation.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }),
          transform: [{
            translateY: motion.reducedMotion
              ? 0
              : animation.interpolate({
                  inputRange: [0, 1],
                  outputRange: direction === 'down' ? [0, 3] : [0, -3],
                }),
          }],
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        hitSlop={8}
        onPress={onPress}
        style={styles.pressable}
      >
        <Icon size={Math.max(15, Math.round(size * 0.54))} color={theme.colors.neutralIcon} strokeWidth={2.4} />
      </Pressable>
    </Animated.View>
  );
}

export function AuthenticatedScrollJumpAction({
  enabled,
  scrollController,
}: {
  enabled: boolean;
  scrollController: AuthenticatedScrollController;
}) {
  const directionRef = useRef<ScrollJumpDirection>(null);
  const [direction, setDirection] = useState<ScrollJumpDirection>(null);

  useEffect(() => {
    if (!enabled || !scrollController) {
      directionRef.current = null;
      setDirection(null);
      return undefined;
    }

    const updateDirection = (snapshot: { y: number; viewportHeight: number; logicalContentHeight: number }) => {
      const next = resolveScrollJumpDirection({
        offset: snapshot.y,
        viewportSize: snapshot.viewportHeight,
        contentSize: snapshot.logicalContentHeight,
      });
      if (directionRef.current === next) return;
      directionRef.current = next;
      setDirection(next);
    };

    updateDirection(scrollController.getScrollSnapshot());
    return scrollController.subscribeScroll(updateDirection);
  }, [enabled, scrollController]);

  if (!enabled || !direction || !scrollController) return null;

  return (
    <View pointerEvents="box-none">
      <ScrollJumpButton
        direction={direction}
        label={direction === 'down' ? 'Scroll to bottom' : 'Scroll to top'}
        onPress={() => {
          if (direction === 'down') {
            scrollController.scrollToBottom();
            return;
          }
          scrollController.scrollToTop();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
  pressable: { width: '100%', height: '100%', borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
});
