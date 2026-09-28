import { type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type PressableProps, type ViewStyle } from 'react-native';

import { previewControlSizes, previewPublicPalette, previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { PreviewText } from './PreviewText';

export type PreviewButtonVariant = 'primary' | 'flat-primary' | 'public-primary' | 'secondary' | 'tertiary' | 'destructive' | 'destructive-filled';
export type PreviewButtonSize = 'compact' | 'small' | 'normal' | 'large';

const heights: Record<PreviewButtonSize, number> = {
  compact: previewControlSizes.buttonCompact,
  small: previewControlSizes.buttonSmall,
  normal: previewControlSizes.buttonNormal,
  large: previewControlSizes.buttonLarge,
};

export function Button({
  children,
  variant = 'primary',
  size = 'normal',
  icon,
  fullWidth = false,
  style,
  disabled,
  ...props
}: PressableProps & {
  children: ReactNode;
  variant?: PreviewButtonVariant;
  size?: PreviewButtonSize;
  icon?: ReactNode;
  fullWidth?: boolean;
  style?: ViewStyle | ViewStyle[];
}) {
  const theme = usePreviewTheme();
  const height = Math.max(previewControlSizes.minimumTouch, heights[size]);
  const authenticatedPrimary = variant === 'primary' || variant === 'flat-primary';

  const palette = authenticatedPrimary
    ? { background: theme.accent.base, border: theme.accent.base, text: '#FFFFFF' }
    : variant === 'public-primary'
      ? { background: previewPublicPalette.forest, border: previewPublicPalette.forest, text: '#FFFFFF' }
      : variant === 'destructive-filled'
        ? { background: theme.status.error, border: theme.status.error, text: '#FFFFFF' }
        : variant === 'destructive'
          ? { background: 'transparent', border: theme.status.error, text: theme.status.error }
          : variant === 'secondary'
            ? { background: theme.colors.surface, border: theme.colors.borderStrong, text: theme.colors.text }
            : { background: 'transparent', border: 'transparent', text: theme.accent.foreground };

  return (
    <Pressable
      {...props}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.base,
        variant === 'public-primary' ? styles.publicRadius : styles.authenticatedRadius,
        {
          minHeight: height,
          backgroundColor: pressed && authenticatedPrimary ? theme.accent.pressed : palette.background,
          borderColor: palette.border,
          opacity: disabled ? 0.5 : pressed ? 0.86 : 1,
        },
        fullWidth && styles.fullWidth,
        pressed && !disabled && styles.pressed,
        pressed && variant === 'public-primary' && { backgroundColor: previewPublicPalette.forestDeep },
        style,
      ]}
    >
      <View style={styles.content}>
        {icon}
        <PreviewText variant="label" style={{ color: palette.text, textAlign: 'center' }}>{children}</PreviewText>
      </View>
    </Pressable>
  );
}

/** Terminal page action, in the normal workspace flow above navigation. */
export function PageAction({ children, onPress, disabled }: { children: ReactNode; onPress: () => void; disabled?: boolean }) {
  return <Button variant="flat-primary" fullWidth onPress={onPress} disabled={disabled}>{children}</Button>;
}

export function IconButton({
  icon,
  label,
  tone = 'neutral',
  framed = false,
  size = previewControlSizes.minimumTouch,
  style,
  ...props
}: Omit<PressableProps, 'children'> & { icon: ReactNode; label: string; tone?: 'neutral' | 'accent' | 'danger'; framed?: boolean; size?: number }) {
  const theme = usePreviewTheme();
  const backgroundColor = tone === 'accent' ? theme.accent.surface : framed ? theme.colors.surface : 'transparent';
  const borderColor = framed ? theme.colors.border : 'transparent';
  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.iconButton,
        { width: size, height: size, borderRadius: size / 2, backgroundColor, borderColor, borderWidth: framed ? 1 : 0 },
        typeof style === 'function' ? style({ pressed }) : style,
        pressed && { opacity: 0.82, transform: [{ scale: 0.97 }] },
      ]}
    >
      {icon}
    </Pressable>
  );
}

export function CircularActionButton({
  icon,
  label,
  tone = 'accent',
  size = 28,
  onPress,
  disabled = false,
}: {
  icon: ReactNode;
  label: string;
  tone?: 'accent' | 'danger' | 'neutral';
  size?: number;
  onPress?: () => void;
  disabled?: boolean;
}) {
  const theme = usePreviewTheme();
  const backgroundColor = tone === 'danger' ? theme.status.error : tone === 'accent' ? theme.accent.base : theme.colors.surfaceSecondary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={disabled}
      accessibilityState={{ disabled }}
      hitSlop={8}
      style={({ pressed }) => [
        styles.circularAction,
        { width: size, height: size, borderRadius: size / 2, backgroundColor },
        pressed && !disabled && { transform: [{ scale: 0.97 }], opacity: 0.84 },
        disabled && { opacity: 0.9 },
      ]}
    >
      {icon}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: previewSpacing.md,
  },
  authenticatedRadius: { borderRadius: previewRadii.pill },
  publicRadius: { borderRadius: previewRadii.md },
  pressed: { transform: [{ scale: 0.992 }] },
  fullWidth: { alignSelf: 'stretch' },
  content: { minHeight: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: previewSpacing.xs },
  iconButton: {
    width: previewControlSizes.minimumTouch,
    height: previewControlSizes.minimumTouch,
    borderRadius: previewRadii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circularAction: { alignItems: 'center', justifyContent: 'center' },
});
