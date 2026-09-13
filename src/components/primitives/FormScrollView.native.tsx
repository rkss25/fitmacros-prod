import type { ReactNode } from 'react';
import {
  Platform,
  StyleSheet,
  type ScrollViewProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

import { spacingTokens } from '../../design/tokens';

export type FormScrollViewProps = Omit<ScrollViewProps, 'contentContainerStyle'> & {
  children: ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
  keyboardBottomOffset?: number;
};

/**
 * Native form scroll owner. Keyboard Controller tracks the focused TextInput
 * and expands the scrollable inset without browser viewport or DOM calculations.
 */
export function FormScrollView({
  children,
  contentContainerStyle,
  keyboardBottomOffset = spacingTokens.xl,
  keyboardDismissMode,
  keyboardShouldPersistTaps = 'handled',
  ...props
}: FormScrollViewProps) {
  return (
    <KeyboardAwareScrollView
      {...props}
      bottomOffset={keyboardBottomOffset}
      keyboardDismissMode={keyboardDismissMode ?? (Platform.OS === 'ios' ? 'interactive' : 'on-drag')}
      keyboardShouldPersistTaps={keyboardShouldPersistTaps}
      contentContainerStyle={[styles.content, contentContainerStyle]}
    >
      {children}
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacingTokens.md,
  },
});
