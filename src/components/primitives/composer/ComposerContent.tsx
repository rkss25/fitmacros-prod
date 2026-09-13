import type { ReactNode } from 'react';

import {
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { spacingTokens } from '../../../design/tokens';

export type ComposerContentProps = {
  children: ReactNode;
  scrollable?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
  keyboardBottomOffset?: number;
  scrollViewProps?: Omit<ScrollViewProps, 'contentContainerStyle'>;
};

export function ComposerContent({
  children,
  scrollable = true,
  contentContainerStyle,
  keyboardBottomOffset: _keyboardBottomOffset,
  scrollViewProps,
}: ComposerContentProps) {
  if (!scrollable) {
    return <View style={[styles.content, contentContainerStyle]}>{children}</View>;
  }

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      {...scrollViewProps}
      contentContainerStyle={[styles.content, contentContainerStyle]}
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacingTokens.md,
    padding: spacingTokens.lg,
  },
});
