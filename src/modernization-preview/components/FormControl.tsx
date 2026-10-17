import { forwardRef, useEffect, useId, useRef, useState, type ComponentProps } from 'react';
import { Animated, Platform, StyleSheet, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { usePreviewMotion } from '../foundation/motion';
import { previewAuthenticatedSurfaceGeometry, previewControlSizes, previewSpacing, previewTypography } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { PreviewTextInput } from './PreviewTextInput';
import { PreviewText } from './PreviewText';

type NativeTextInputProps = ComponentProps<typeof TextInput>;

/** A genuine gap in the shared outline keeps the floating label fully transparent. */
function notchedOutlinePath(width: number, height: number, labelWidth: number, compact: boolean) {
  const inset = 0.5;
  const radius = previewAuthenticatedSurfaceGeometry.fieldRadius;
  const scaledWidth = labelWidth * 0.79;
  const labelLeft = compact ? 3 : previewSpacing.sm;
  const scaledLeft = labelLeft + (labelWidth - scaledWidth) / 2;
  const gapStart = Math.min(width - radius - 3, Math.max(radius + 1, scaledLeft - 2));
  const gapEnd = Math.min(width - radius - 1, Math.max(gapStart + 1, scaledLeft + scaledWidth + 2));
  const right = width - inset;
  const bottom = height - inset;

  return [
    `M ${radius} ${inset} H ${gapStart}`,
    `M ${gapEnd} ${inset} H ${width - radius}`,
    `Q ${right} ${inset} ${right} ${radius}`,
    `V ${height - radius} Q ${right} ${bottom} ${width - radius} ${bottom}`,
    `H ${radius} Q ${inset} ${bottom} ${inset} ${height - radius}`,
    `V ${radius} Q ${inset} ${inset} ${radius} ${inset}`,
  ].join(' ');
}

export const FormControl = forwardRef<TextInput, NativeTextInputProps & {
  label?: string;
  helper?: string;
  error?: string;
  compact?: boolean;
  /** Keep the empty floating label centered in a taller editable field. */
  centerEmptyLabel?: boolean;
}>(({ label, helper, error, compact = false, centerEmptyLabel = false, style, onFocus, onBlur, nativeID, accessibilityHint, placeholder, multiline, value, defaultValue, ...props }, ref) => {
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
  const [notchOpen, setNotchOpen] = useState(hasValue);
  const [labelWidth, setLabelWidth] = useState(0);
  const [fieldSize, setFieldSize] = useState({ width: 0, height: 0 });
  const borderColor = error ? theme.status.error : focused ? theme.accent.base : theme.colors.border;
  const showNotch = Boolean(label) && notchOpen && labelWidth > 0 && fieldSize.width > 2 * previewAuthenticatedSurfaceGeometry.fieldRadius + 20;

  useEffect(() => {
    if (shouldFloat) setNotchOpen(true);
    const animation = Animated.timing(floatProgress, {
      toValue: shouldFloat ? 1 : 0,
      duration: motion.reducedMotion ? 0 : 170,
      useNativeDriver: true,
    });
    animation.start(({ finished }) => {
      if (finished && !shouldFloat) setNotchOpen(false);
    });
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
      <View
        style={styles.inputContainer}
        onLayout={label ? (event) => {
          const { width, height } = event.nativeEvent.layout;
          setFieldSize((current) => current.width === width && current.height === height ? current : { width, height });
        } : undefined}
      >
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
              borderColor: showNotch ? 'transparent' : error ? theme.status.error : focused ? theme.accent.base : theme.colors.border,
            },
            style,
          ]}
        />
        {showNotch ? (
          <Svg
            accessible={false}
            pointerEvents="none"
            width={fieldSize.width}
            height={fieldSize.height}
            style={StyleSheet.absoluteFillObject}
          >
            <Path
              d={notchedOutlinePath(fieldSize.width, fieldSize.height, labelWidth, compact)}
              fill="none"
              stroke={borderColor}
              strokeWidth={1}
            />
          </Svg>
        ) : null}
        {label ? (
          <Animated.Text
            numberOfLines={1}
            onLayout={(event) => {
              const width = Math.ceil(event.nativeEvent.layout.width);
              setLabelWidth((current) => current === width ? current : width);
            }}
            accessible={false}
            pointerEvents="none"
            style={[
              styles.floatingLabel,
              compact && styles.compactFloatingLabel,
              {
                color: error ? theme.status.error : focused ? theme.accent.foreground : hasValue ? theme.colors.textMuted : theme.colors.textSoft,
                transform: [
                  { translateY: floatProgress.interpolate({ inputRange: [0, 1], outputRange: [centerEmptyLabel && fieldSize.height > 0 ? fieldSize.height / 2 : 23, 0] }) },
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
    borderRadius: previewAuthenticatedSurfaceGeometry.fieldRadius,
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
    fontSize: previewTypography.size.body,
    lineHeight: previewTypography.lineHeight.itemTitle,
    fontWeight: '500',
  },
  compactFloatingLabel: { left: 3 },
});
