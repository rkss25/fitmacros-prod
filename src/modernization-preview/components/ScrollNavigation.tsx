import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, View } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { usePreviewMotion } from '../foundation/motion';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { useAuthenticatedScrollController } from './Shells';

export function ScrollJumpButton({
  direction,
  label,
  onPress,
  pulse = false,
  size = 28,
}: {
  direction: 'up' | 'down';
  label: string;
  onPress: () => void;
  pulse?: boolean;
  size?: number;
}) {
  const theme = usePreviewTheme();
  const motion = usePreviewMotion();
  const animation = useRef(new Animated.Value(0)).current;
  const Icon = direction === 'up' ? previewIcons.scrollUp : previewIcons.scrollDown;

  useEffect(() => {
    animation.stopAnimation();
    animation.setValue(0);
    if (!pulse || motion.reducedMotion) return undefined;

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
  }, [animation, motion.reducedMotion, pulse]);

  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: theme.colors.surfaceRaised,
          opacity: pulse && !motion.reducedMotion
            ? animation.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] })
            : 0.9,
          transform: [{
            translateY: pulse && !motion.reducedMotion
              ? animation.interpolate({
                  inputRange: [0, 1],
                  outputRange: direction === 'down' ? [0, 3] : [0, -3],
                })
              : 0,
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

export function AuthenticatedScrollToTopAction({
  enabled,
  minScrollY = 960,
  minViewportMultiples = 1.75,
}: {
  enabled: boolean;
  minScrollY?: number;
  minViewportMultiples?: number;
}) {
  const scrollController = useAuthenticatedScrollController();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!enabled || !scrollController) {
      setVisible(false);
      return undefined;
    }

    const updateVisibility = (snapshot: { y: number; viewportHeight: number }) => {
      const threshold = Math.max(minScrollY, snapshot.viewportHeight * minViewportMultiples);
      setVisible(snapshot.y >= threshold);
    };

    updateVisibility(scrollController.getScrollSnapshot());
    return scrollController.subscribeScroll(updateVisibility);
  }, [enabled, minScrollY, minViewportMultiples, scrollController]);

  if (!enabled || !visible || !scrollController) return null;

  return (
    <View pointerEvents="box-none">
      <ScrollJumpButton
        direction="up"
        label="Scroll to top"
        onPress={() => scrollController.scrollToTop()}
        size={32}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
  pressable: { width: '100%', height: '100%', borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
});
