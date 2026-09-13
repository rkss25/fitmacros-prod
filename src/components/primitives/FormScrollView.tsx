import type { ReactNode } from 'react';
import {
  ScrollView,
  StyleSheet,
  type ScrollViewProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { spacingTokens } from '../../design/tokens';

export type FormScrollViewProps = Omit<ScrollViewProps, 'contentContainerStyle'> & {
  children: ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
  keyboardBottomOffset?: number;
};

export function FormScrollView({
  children,
  contentContainerStyle,
  keyboardBottomOffset: _keyboardBottomOffset,
  keyboardShouldPersistTaps = 'handled',
  ...props
}: FormScrollViewProps) {
  return (
    <ScrollView
      {...props}
      keyboardShouldPersistTaps={keyboardShouldPersistTaps}
      contentContainerStyle={[styles.content, contentContainerStyle]}
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacingTokens.md,
  },
});
