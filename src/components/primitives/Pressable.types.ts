import type {
  PressableProps as ReactNativePressableProps,
  StyleProp,
  ViewStyle,
} from 'react-native';

import type { HapticIntent } from '../../platform/haptics/hapticsService.contract';

export type PressMotion = 'none' | 'subtle' | 'standard';

export type FitmacrosPressableProps = Omit<ReactNativePressableProps, 'style'> & {
  style?: StyleProp<ViewStyle> | ((state: { pressed: boolean }) => StyleProp<ViewStyle>);
  visualHeight?: number;
  busy?: boolean;
  motion?: PressMotion;
  hapticIntent?: HapticIntent | null;
};
