import { forwardRef, useState, type ComponentProps } from 'react';
import { Platform, StyleSheet, TextInput, View } from 'react-native';

import { previewControlSizes, previewRadii, previewSpacing, previewTypography } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewFocusVisibilityRegistration } from '../interaction/focus/PreviewFocusVisibilityContext';
import { PreviewText } from './PreviewText';

type NativeTextInputProps = ComponentProps<typeof TextInput>;

export const FormControl = forwardRef<TextInput, NativeTextInputProps & {
  label?: string;
  helper?: string;
  error?: string;
}>(({ label, helper, error, style, onFocus, onBlur, ...props }, ref) => {
  const theme = usePreviewTheme();
  const { requestFocusedControlReveal } = usePreviewFocusVisibilityRegistration();
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.stack}>
      {label ? <PreviewText variant="label">{label}</PreviewText> : null}
      <TextInput
        ref={ref}
        {...props}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
          requestFocusedControlReveal();
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        placeholderTextColor={theme.colors.textSoft}
        accessibilityLabel={props.accessibilityLabel || label}
        style={[
          styles.input,
          Platform.OS === 'web' && styles.webInput,
          {
            color: theme.colors.text,
            backgroundColor: theme.colors.surface,
            borderColor: error ? theme.status.error : focused ? theme.accent.base : theme.colors.border,
          },
          style,
        ]}
      />
      {error ? <PreviewText variant="caption" tone="danger">{error}</PreviewText> : helper ? <PreviewText variant="caption" tone="muted">{helper}</PreviewText> : null}
    </View>
  );
});
FormControl.displayName = 'FormControl';

const styles = StyleSheet.create({
  stack: { gap: previewSpacing.xxs },
  input: {
    minHeight: previewControlSizes.input,
    borderRadius: previewRadii.md,
    borderWidth: 1,
    paddingHorizontal: previewSpacing.sm,
    fontSize: previewTypography.size.body,
  },
  webInput: {
    fontSize: 16,
    outlineStyle: 'none',
  } as any,
});
