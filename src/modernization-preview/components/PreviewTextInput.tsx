import { forwardRef, type ComponentProps } from 'react';
import { Platform, StyleSheet, TextInput } from 'react-native';

import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewInputFocus } from '../interaction/focus/usePreviewInputFocus';

export type PreviewTextInputProps = ComponentProps<typeof TextInput> & {
  /** Notify the presentation of focus state without duplicating focus mechanics. */
  onFocusChange?: (focused: boolean) => void;
};

/** Canonical text input primitive for Modernization Preview. */
export const PreviewTextInput = forwardRef<TextInput, PreviewTextInputProps>(function PreviewTextInput({
  onFocus,
  onBlur,
  onFocusChange,
  placeholderTextColor,
  style,
  ...props
}, ref) {
  const theme = usePreviewTheme();
  const { onFocus: handleFocus, onBlur: handleBlur } = usePreviewInputFocus({
    onFocus: (event) => {
      onFocusChange?.(true);
      onFocus?.(event);
    },
    onBlur: (event) => {
      onFocusChange?.(false);
      onBlur?.(event);
    },
  });

  return (
    <TextInput
      {...props}
      ref={ref}
      onFocus={handleFocus}
      onBlur={handleBlur}
      placeholderTextColor={placeholderTextColor ?? theme.colors.textSoft}
      style={[style, Platform.OS === 'web' && styles.webInput]}
    />
  );
});

const styles = StyleSheet.create({
  webInput: {
    fontSize: 16,
    outlineStyle: 'none',
  } as any,
});
