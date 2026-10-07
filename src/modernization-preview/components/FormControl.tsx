import { forwardRef, useId, useState, type ComponentProps } from 'react';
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
}>(({ label, helper, error, style, onFocus, onBlur, nativeID, accessibilityHint, ...props }, ref) => {
  const theme = usePreviewTheme();
  const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const inputId = nativeID || `fitmacros-preview-field-${generatedId || 'input'}`;
  const helperId = `${inputId}-helper`;
  const errorId = `${inputId}-error`;
  const describedBy = error ? errorId : helper ? helperId : undefined;
  const { requestFocusedControlReveal } = usePreviewFocusVisibilityRegistration();
  const [focused, setFocused] = useState(false);
  const webAccessibilityProps = Platform.OS === 'web'
    ? ({
        'aria-invalid': error ? true : undefined,
        'aria-describedby': describedBy,
        'aria-errormessage': error ? errorId : undefined,
      } as Record<string, unknown>)
    : {};
  const nativeAccessibilityHint = Platform.OS === 'web'
    ? accessibilityHint
    : [accessibilityHint, error].filter(Boolean).join('. ') || undefined;
  return (
    <View style={styles.stack}>
      {label ? <PreviewText variant="label">{label}</PreviewText> : null}
      <TextInput
        ref={ref}
        {...props}
        {...webAccessibilityProps as any}
        nativeID={inputId}
        accessibilityHint={nativeAccessibilityHint}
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
      {error ? (
        <PreviewText
          nativeID={errorId}
          variant="caption"
          tone="danger"
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
        >
          {error}
        </PreviewText>
      ) : helper ? (
        <PreviewText nativeID={helperId} variant="caption" tone="muted">{helper}</PreviewText>
      ) : null}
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
