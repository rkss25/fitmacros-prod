import { forwardRef, useEffect, useId, useRef, useState, type ComponentProps } from 'react';
import { Animated, Platform, StyleSheet, TextInput, View } from 'react-native';

import { usePreviewMotion } from '../foundation/motion';
import { previewControlSizes, previewRadii, previewSpacing, previewTypography } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { PreviewTextInput } from './PreviewTextInput';
import { PreviewText } from './PreviewText';

type NativeTextInputProps = ComponentProps<typeof TextInput>;

export const FormControl = forwardRef<TextInput, NativeTextInputProps & {
  label?: string;
  helper?: string;
  error?: string;
  compact?: boolean;
}>(({ label, helper, error, compact = false, style, onFocus, onBlur, nativeID, accessibilityHint, placeholder, multiline, value, defaultValue, ...props }, ref) => {
  const theme = usePreviewTheme();
  const motion = usePreviewMotion();
  const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const inputId = nativeID || `fitmacros-preview-field-${generatedId || 'input'}`;
  const helperId = `${inputId}-helper`;
  const errorId = `${inputId}-error`;
  const describedBy = error ? errorId : helper ? helperId : undefined;
  const [focused, setFocused] = useState(false);
  const hasValue = String(value ?? defaultValue ?? '').length > 0;
  const shouldFloat = Boolean(label) && (focused || hasValue);
  const floatProgress = useRef(new Animated.Value(hasValue ? 1 : 0)).current;

  useEffect(() => {
    const animation = Animated.timing(floatProgress, {
      toValue: shouldFloat ? 1 : 0,
      duration: motion.reducedMotion ? 0 : 170,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [floatProgress, motion.reducedMotion, shouldFloat]);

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
      <View style={styles.inputContainer}>
        <PreviewTextInput
          ref={ref}
          {...props}
          {...webAccessibilityProps as any}
          value={value}
          defaultValue={defaultValue}
          multiline={multiline}
          nativeID={inputId}
          accessibilityHint={nativeAccessibilityHint}
          onFocus={onFocus}
          onBlur={onBlur}
          onFocusChange={setFocused}
          placeholder={label ? (focused ? placeholder : undefined) : placeholder}
          placeholderTextColor={theme.colors.textSoft}
          accessibilityLabel={props.accessibilityLabel || label}
          style={[
            styles.input,
            compact && styles.compactInput,
            multiline && styles.multilineInput,
            {
              color: theme.colors.text,
              backgroundColor: theme.colors.surface,
              borderColor: error ? theme.status.error : focused ? theme.accent.base : theme.colors.border,
            },
            style,
          ]}
        />
        {label ? (
          <Animated.Text
            accessible={false}
            pointerEvents="none"
            style={[
              styles.floatingLabel,
              compact && styles.compactFloatingLabel,
              {
                backgroundColor: theme.colors.surface,
                color: error ? theme.status.error : focused ? theme.accent.foreground : hasValue ? theme.colors.textMuted : theme.colors.textSoft,
                transform: [
                  { translateY: floatProgress.interpolate({ inputRange: [0, 1], outputRange: [23, 0] }) },
                  { scale: floatProgress.interpolate({ inputRange: [0, 1], outputRange: [1, 0.79] }) },
                ],
              },
            ]}
          >
            {label}
          </Animated.Text>
        ) : null}
      </View>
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
  inputContainer: { position: 'relative' },
  input: {
    minHeight: previewControlSizes.input,
    borderRadius: previewRadii.md,
    borderWidth: 1,
    paddingHorizontal: previewSpacing.sm,
    fontSize: previewTypography.size.body,
  },
  compactInput: {
    minHeight: previewControlSizes.minimumTouch,
    paddingHorizontal: previewSpacing.xs,
  },
  multilineInput: {
    minHeight: 88,
    paddingTop: previewSpacing.md,
    paddingBottom: previewSpacing.xs,
    textAlignVertical: 'top',
  },
  floatingLabel: {
    position: 'absolute',
    left: previewSpacing.sm,
    top: -10,
    zIndex: 2,
    paddingHorizontal: 4,
    fontSize: previewTypography.size.body,
    lineHeight: 20,
    fontWeight: '500',
  },
  compactFloatingLabel: { left: 3, paddingHorizontal: 2 },
});
