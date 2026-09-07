import {
  Pressable as ReactNativePressable,
  StyleSheet,
  type PressableProps as ReactNativePressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { controlTokens } from '../../design/tokens';
import {
  getMinimumHitSlop,
  getPressableAccessibilityState,
} from './accessibility';

export type PressableProps = Omit<ReactNativePressableProps, 'style'> & {
  style?: StyleProp<ViewStyle> | ((state: { pressed: boolean }) => StyleProp<ViewStyle>);
  visualHeight?: number;
  busy?: boolean;
};

export function Pressable({
  accessibilityRole = 'button',
  accessibilityState,
  busy = false,
  disabled = false,
  hitSlop,
  style,
  visualHeight = controlTokens.minimumTouchTarget,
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
