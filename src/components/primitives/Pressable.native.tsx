import { useState } from 'react';
import {
  Pressable as ReactNativePressable,
  StyleSheet,
} from 'react-native';
import Animated, {
  cancelAnimation,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { controlTokens } from '../../design/tokens';
import hapticsService from '../../platform/haptics/hapticsService.native';
import {
  getMinimumHitSlop,
  getPressableAccessibilityState,
} from './accessibility';
import { getPressMotionProfile } from './pressMotionContract';
import type { FitmacrosPressableProps } from './Pressable.types';

const AnimatedNativePressable = Animated.createAnimatedComponent(ReactNativePressable);

export type PressableProps = FitmacrosPressableProps;

export function Pressable({
  accessibilityRole = 'button',
  accessibilityState,
  busy = false,
  disabled = false,
  hitSlop,
  style,
  visualHeight = controlTokens.minimumTouchTarget,
  motion = 'none',
  hapticIntent = null,
  onPress,
  onPressIn,
  onPressOut,
  ...props
}: PressableProps) {
  const [pressed, setPressed] = useState(false);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const isDisabled = Boolean(disabled);
  const resolvedHitSlop = hitSlop ?? getMinimumHitSlop(visualHeight);
  const baseAccessibilityState = getPressableAccessibilityState({ disabled: isDisabled, busy });
  const motionProfile = getPressMotionProfile(motion);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  function animatePressed(nextPressed: boolean) {
    if (motion === 'none') return;
    cancelAnimation(scale);
    cancelAnimation(opacity);
    scale.value = withTiming(nextPressed ? motionProfile.scale : 1, {
      duration: motionProfile.durationMs,
      reduceMotion: ReduceMotion.System,
    });
    opacity.value = withTiming(nextPressed ? motionProfile.opacity : 1, {
      duration: motionProfile.durationMs,
      reduceMotion: ReduceMotion.System,
    });
  }

  return (
    <AnimatedNativePressable
      {...props}
      accessibilityRole={accessibilityRole}
      accessibilityState={{ ...baseAccessibilityState, ...accessibilityState }}
      disabled={isDisabled || busy}
      hitSlop={resolvedHitSlop}
      onPress={(event) => {
        if (hapticIntent) {
          void hapticsService.implementation?.trigger(hapticIntent);
        }
        onPress?.(event);
      }}
      onPressIn={(event) => {
        setPressed(true);
        animatePressed(true);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        setPressed(false);
        animatePressed(false);
        onPressOut?.(event);
      }}
      style={[
        styles.base,
        { minHeight: visualHeight },
        typeof style === 'function' ? style({ pressed }) : style,
        animatedStyle,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
