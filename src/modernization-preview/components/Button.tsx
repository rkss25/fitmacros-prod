import { useEffect, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type PressableProps, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { previewAppearanceColors, previewControlSizes, previewPublicPalette, previewRadii, previewSpacing, type PreviewResolvedThemeMode } from '../foundation/tokens';
import { previewIcons } from '../foundation/icons';
import { setPreviewPressProgress, triggerPreviewIconPop, triggerPreviewTileIconPop, usePreviewMotion } from '../foundation/motion';
import { mixHex } from '../foundation/material';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { PreviewText } from './PreviewText';
import { MaterialFill } from './MaterialFill';
import { IconStage } from './IconStage';

export type PreviewButtonVariant = 'primary' | 'flat-primary' | 'public-primary' | 'secondary' | 'tertiary' | 'destructive' | 'destructive-filled';
export type PreviewButtonSize = 'compact' | 'small' | 'normal' | 'large';

const THEME_TOGGLE_WIDTH = 54;
const THEME_TOGGLE_HEIGHT = 32;
const THEME_TOGGLE_THUMB_SIZE = 28;
const THEME_TOGGLE_BORDER_WIDTH = 1;
const THEME_TOGGLE_INNER_GAP = 1;
const THEME_TOGGLE_LIGHT_X = 0;
const THEME_TOGGLE_DARK_X =
  THEME_TOGGLE_WIDTH
  - (THEME_TOGGLE_BORDER_WIDTH * 2)
  - (THEME_TOGGLE_INNER_GAP * 2)
  - THEME_TOGGLE_THUMB_SIZE;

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
  onPressIn,
  onPressOut,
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
  const motion = usePreviewMotion();
  const height = Math.max(previewControlSizes.minimumTouch, heights[size]);
  const authenticatedPrimary = variant === 'primary' || variant === 'flat-primary';
  const pressProgress = useSharedValue(0);
  const pressedLayerStyle = useAnimatedStyle(() => ({
    opacity: pressProgress.value,
  }));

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

  const pressedBackground = authenticatedPrimary
    ? theme.accent.pressed
    : variant === 'public-primary'
      ? previewPublicPalette.forestDeep
      : variant === 'destructive-filled'
        ? mixHex(theme.status.error, '#000000', 0.08)
        : variant === 'secondary'
          ? theme.colors.surfaceNeutralStrong
          : variant === 'destructive'
            ? mixHex(theme.status.error, '#FFFFFF', theme.mode === 'dark' ? 0.05 : 0.90)
            : theme.colors.surfaceNeutral;
  const materialBaseColor = authenticatedPrimary
    ? theme.accent.base
    : variant === 'destructive-filled'
      ? theme.status.error
      : null;

  return (
    <View style={[fullWidth && styles.fullWidth, style]}>
      <Pressable
        {...props}
        disabled={disabled}
        accessibilityRole="button"
        onPressIn={(event) => {
          if (!disabled) setPreviewPressProgress(pressProgress, true, motion.reducedMotion);
          onPressIn?.(event);
        }}
        onPressOut={(event) => {
          if (!disabled) setPreviewPressProgress(pressProgress, false, motion.reducedMotion);
          onPressOut?.(event);
        }}
        style={[
          styles.base,
          variant === 'public-primary' ? styles.publicRadius : styles.authenticatedRadius,
          {
            minHeight: height,
            backgroundColor: materialBaseColor ? 'transparent' : palette.background,
            borderColor: palette.border,
            opacity: disabled ? 0.5 : 1,
          },
          fullWidth && styles.fullWidth,
        ]}
      >
        {materialBaseColor ? <MaterialFill color={materialBaseColor} /> : null}
        <Animated.View pointerEvents="none" style={[styles.pressedLayer, pressedLayerStyle]}>
          {materialBaseColor
            ? <MaterialFill color={pressedBackground} compressed variant="button-pressed" />
            : <View style={[StyleSheet.absoluteFillObject, { backgroundColor: pressedBackground }]} />}
        </Animated.View>
        <View style={styles.content}>
          {icon}
          <PreviewText variant="label" style={{ color: palette.text, textAlign: 'center' }}>{children}</PreviewText>
        </View>
      </Pressable>
    </View>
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
  onPressIn,
  ...props
}: Omit<PressableProps, 'children'> & {
  icon: ReactNode;
  label: string;
  tone?: 'neutral' | 'accent' | 'danger';
  framed?: boolean;
  size?: number;
}) {
  const theme = usePreviewTheme();
  const motion = usePreviewMotion();
  const pressScale = useSharedValue(1);
  const backgroundColor = tone === 'accent' ? theme.colors.surfaceNeutral : framed ? theme.colors.surface : 'transparent';
  const borderColor = framed ? theme.colors.border : 'transparent';
  const popStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressScale.value }],
  }));

  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPressIn={(event) => {
        if (!props.disabled) triggerPreviewIconPop(pressScale, motion.reducedMotion);
        onPressIn?.(event);
      }}
      style={({ pressed }) => [
        styles.iconButton,
        { width: size, height: size, borderRadius: size / 2, backgroundColor, borderColor, borderWidth: framed ? 1 : 0 },
        typeof style === 'function' ? style({ pressed }) : style,
        props.disabled && { opacity: 0.5 },
      ]}
    >
      <Animated.View style={[styles.iconButtonContent, popStyle]}>
        <IconStage size={Math.max(18, Math.min(24, size - 14))}>{icon}</IconStage>
      </Animated.View>
    </Pressable>
  );
}

export function ActionTileButton({
  icon,
  label,
  accessibilityLabel,
  onPress,
  disabled = false,
  strongSurface = false,
}: {
  icon: ReactNode;
  label: string;
  accessibilityLabel?: string;
  onPress: () => void;
  disabled?: boolean;
  /** Optional stronger contrast when a method tile sits inside a bright section surface. */
  strongSurface?: boolean;
}) {
  const theme = usePreviewTheme();
  const motion = usePreviewMotion();
  const pressProgress = useSharedValue(0);
  const iconScale = useSharedValue(1);
  const pressedLayerStyle = useAnimatedStyle(() => ({ opacity: pressProgress.value }));
  const iconPopStyle = useAnimatedStyle(() => ({ transform: [{ scale: iconScale.value }] }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => {
        if (disabled) return;
        setPreviewPressProgress(pressProgress, true, motion.reducedMotion);
        triggerPreviewTileIconPop(iconScale, motion.reducedMotion);
      }}
      onPressOut={() => {
        if (!disabled) setPreviewPressProgress(pressProgress, false, motion.reducedMotion);
      }}
      style={[styles.actionTile, { backgroundColor: strongSurface ? theme.colors.surfaceNeutralStrong : theme.colors.surfaceNeutral }, disabled && styles.actionTileDisabled]}
    >
      <Animated.View pointerEvents="none" style={[styles.pressedLayer, { backgroundColor: strongSurface ? theme.colors.surfaceSecondary : theme.colors.surfaceNeutralStrong }, pressedLayerStyle]} />
      <Animated.View style={[styles.actionTileIcon, iconPopStyle]}>
        <IconStage size={24}>{icon}</IconStage>
      </Animated.View>
      <PreviewText variant="caption" style={styles.actionTileLabel}>{label}</PreviewText>
    </Pressable>
  );
}

export function DismissButton({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  const theme = usePreviewTheme();
  const Close = previewIcons.close;
  return (
    <IconButton
      label={label}
      framed
      size={36}
      onPress={onPress}
      icon={<Close size={18} color={theme.colors.neutralIcon} />}
    />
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
  const iconColor = dark
    ? previewAppearanceColors.darkThemeIcon
    : previewAppearanceColors.lightThemeIcon;
  const thumbX = useSharedValue(dark ? THEME_TOGGLE_DARK_X : THEME_TOGGLE_LIGHT_X);

  useEffect(() => {
    thumbX.value = withTiming(
      dark ? THEME_TOGGLE_DARK_X : THEME_TOGGLE_LIGHT_X,
      { duration: 170 },
    );
  }, [dark, thumbX]);

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: thumbX.value }],
  }));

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
          backgroundColor: theme.colors.surfaceNeutral,
          borderColor: theme.colors.border,
          opacity: pressed ? 0.92 : 1,
        },
      ]}
    >
      <Animated.View
        style={[
          styles.themeToggleThumb,
          {
            backgroundColor: dark ? theme.colors.surfaceNeutralStrong : theme.colors.surfaceRaised,
            borderColor: theme.colors.border,
          },
          thumbStyle,
        ]}
      >
        <IconStage size={20}><Icon size={16} color={iconColor} strokeWidth={2} /></IconStage>
      </Animated.View>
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
  tone?: 'accent' | 'positive' | 'danger' | 'neutral';
  size?: number;
  onPress?: () => void;
  disabled?: boolean;
}) {
  const theme = usePreviewTheme();
  const motion = usePreviewMotion();
  const pressScale = useSharedValue(1);
  const materialColor = tone === 'danger' ? theme.status.error : tone === 'positive' ? theme.status.success : tone === 'accent' ? theme.accent.base : null;
  const popStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressScale.value }],
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      onPressIn={() => {
        if (!disabled) {
          triggerPreviewIconPop(pressScale, motion.reducedMotion);
        }
      }}
      disabled={disabled}
      accessibilityState={{ disabled }}
      hitSlop={8}
      style={[
        styles.circularAction,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
        disabled && { opacity: 0.9 },
      ]}
    >
      <Animated.View
        style={[
          styles.circularActionVisual,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: materialColor ? 'transparent' : theme.colors.surfaceSecondary,
          },
          popStyle,
        ]}
      >
        {materialColor ? <MaterialFill color={materialColor} /> : null}
        <View style={styles.circularActionContent}><IconStage size={Math.max(18, Math.min(22, size - 8))}>{icon}</IconStage></View>
      </Animated.View>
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
  fullWidth: { alignSelf: 'stretch' },
  content: { zIndex: 1, minHeight: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: previewSpacing.xs },
  pressedLayer: { ...StyleSheet.absoluteFillObject, zIndex: 0, overflow: 'hidden' },
  actionTile: { flex: 1, minWidth: 0, minHeight: 66, borderRadius: previewRadii.card, alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: previewSpacing.xs, overflow: 'hidden', position: 'relative' },
  actionTileDisabled: { opacity: 0.5 },
  actionTileIcon: { zIndex: 1, alignItems: 'center', justifyContent: 'center' },
  actionTileLabel: { zIndex: 1, fontSize: 10.5, lineHeight: 13 },
  iconButton: {
    width: previewControlSizes.minimumTouch,
    height: previewControlSizes.minimumTouch,
    borderRadius: previewRadii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeToggle: {
    width: THEME_TOGGLE_WIDTH,
    height: THEME_TOGGLE_HEIGHT,
    borderRadius: previewRadii.pill,
    borderWidth: THEME_TOGGLE_BORDER_WIDTH,
    padding: THEME_TOGGLE_INNER_GAP,
    alignItems: 'flex-start',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  themeToggleThumb: {
    width: THEME_TOGGLE_THUMB_SIZE,
    height: THEME_TOGGLE_THUMB_SIZE,
    borderRadius: THEME_TOGGLE_THUMB_SIZE / 2,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circularAction: { alignItems: 'center', justifyContent: 'center' },
  circularActionVisual: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative' },
  circularActionContent: { ...StyleSheet.absoluteFillObject, zIndex: 1, alignItems: 'center', justifyContent: 'center' },
});
