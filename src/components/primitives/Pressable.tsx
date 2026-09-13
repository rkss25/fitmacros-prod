import {
  Pressable as ReactNativePressable,
  StyleSheet,
} from 'react-native';

import { controlTokens } from '../../design/tokens';
import {
  getMinimumHitSlop,
  getPressableAccessibilityState,
} from './accessibility';
import type { FitmacrosPressableProps } from './Pressable.types';

export type PressableProps = FitmacrosPressableProps;

export function Pressable({
  accessibilityRole = 'button',
  accessibilityState,
  busy = false,
  disabled = false,
  hitSlop,
  style,
  visualHeight = controlTokens.minimumTouchTarget,
  motion: _motion = 'none',
  hapticIntent: _hapticIntent = null,
  ...props
}: PressableProps) {
  const isDisabled = Boolean(disabled);
  const resolvedHitSlop = hitSlop ?? getMinimumHitSlop(visualHeight);
  const baseAccessibilityState = getPressableAccessibilityState({ disabled: isDisabled, busy });

  return (
    <ReactNativePressable
      {...props}
      accessibilityRole={accessibilityRole}
      accessibilityState={{ ...baseAccessibilityState, ...accessibilityState }}
      disabled={isDisabled || busy}
      hitSlop={resolvedHitSlop}
      style={(state) => [
        styles.base,
        { minHeight: visualHeight },
        typeof style === 'function' ? style(state) : style,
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
