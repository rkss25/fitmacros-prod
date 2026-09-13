import type { ReactNode } from 'react';

import {
  StyleSheet,
  View,
  type ScrollViewProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { spacingTokens } from '../../../design/tokens';
import { FormScrollView } from '../FormScrollView';

export type ComposerContentProps = {
  children: ReactNode;
  scrollable?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
  keyboardBottomOffset?: number;
  scrollViewProps?: Omit<ScrollViewProps, 'contentContainerStyle'>;
};

/**
 * Native composer content uses one keyboard-aware scroll owner. Drag-to-dismiss
 * lives only on the ComposerShell handle, so vertical form scrolling never has
 * to compete with a full-panel pan recognizer.
 */
export function ComposerContent({
  children,
  scrollable = true,
  contentContainerStyle,
  keyboardBottomOffset = spacingTokens.xxl,
  scrollViewProps,
}: ComposerContentProps) {
  if (!scrollable) {
    return <View style={[styles.content, contentContainerStyle]}>{children}</View>;
  }

  return (
    <FormScrollView
      {...scrollViewProps}
      keyboardBottomOffset={keyboardBottomOffset}
      contentContainerStyle={[styles.content, contentContainerStyle]}
    >
      {children}
    </FormScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacingTokens.md,
    padding: spacingTokens.lg,
  },
});
