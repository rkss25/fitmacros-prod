import { type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type PressableProps, type ViewStyle } from 'react-native';

import { previewControlSizes, previewPublicPalette, previewRadii, previewSpacing, type PreviewResolvedThemeMode } from '../foundation/tokens';
import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { PreviewText } from './PreviewText';
import { MaterialFill } from './MaterialFill';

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
          backgroundColor: authenticatedPrimary || variant === 'destructive-filled' ? 'transparent' : pressed && variant === 'public-primary' ? previewPublicPalette.forestDeep : palette.background,
          borderColor: palette.border,
          opacity: disabled ? 0.5 : pressed ? 0.9 : 1,
        },
        fullWidth && styles.fullWidth,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      {({ pressed }) => (
        <>
          {authenticatedPrimary ? <MaterialFill color={pressed ? theme.accent.pressed : theme.accent.base} /> : null}
          {variant === 'destructive-filled' ? <MaterialFill color={theme.status.error} /> : null}
          <View style={styles.content}>
            {icon}
            <PreviewText variant="label" style={{ color: palette.text, textAlign: 'center' }}>{children}</PreviewText>
          </View>
        </>
      )}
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

export function ThemeToggle({
  mode,
  onToggle,
}: {
  mode: PreviewResolvedThemeMode;
  onToggle: () => void;
}) {
  const theme = usePreviewTheme();
  const dark = mode === 'dark';
  const Icon = dark ? previewIcons.darkTheme : previewIcons.lightTheme;

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      accessibilityState={{ checked: dark }}
      onPress={onToggle}
      hitSlop={4}
      style={({ pressed }) => [
        styles.themeToggle,
        {
          backgroundColor: dark ? '#2D3338' : '#FFFFFF',
          borderColor: dark ? 'rgba(255,255,255,0.12)' : theme.colors.border,
        },
        theme.shadows.subtle,
        pressed && { transform: [{ scale: 1.035 }], opacity: 0.92 },
      ]}
    >
      <View
        style={[
          styles.themeToggleThumb,
          {
            backgroundColor: dark ? '#3B444A' : '#FFF3CF',
            transform: [{ translateX: dark ? 0 : 24 }],
          },
        ]}
      >
        <Icon size={17} color={dark ? '#DCE5E1' : '#E3A52B'} strokeWidth={2.1} />
      </View>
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
  const materialColor = tone === 'danger' ? theme.status.error : tone === 'accent' ? theme.accent.base : null;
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
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: materialColor ? 'transparent' : theme.colors.surfaceSecondary,
        },
        pressed && !disabled && { transform: [{ scale: 0.97 }], opacity: 0.88 },
        disabled && { opacity: 0.9 },
      ]}
    >
      {materialColor ? <MaterialFill color={materialColor} /> : null}
      <View style={styles.circularActionContent}>{icon}</View>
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
  content: { zIndex: 1, minHeight: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: previewSpacing.xs },
  iconButton: {
    width: previewControlSizes.minimumTouch,
    height: previewControlSizes.minimumTouch,
    borderRadius: previewRadii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeToggle: {
    width: 58,
    height: 34,
    borderRadius: previewRadii.pill,
    borderWidth: 1,
    padding: 2,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  themeToggleThumb: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circularAction: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative' },
  circularActionContent: { zIndex: 1, alignItems: 'center', justifyContent: 'center' },
});
