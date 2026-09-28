import { useMemo, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type PressableProps, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop, Circle } from 'react-native-svg';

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

function PrimaryButtonFill({ hovered, pressed }: { hovered: boolean; pressed: boolean }) {
  const theme = usePreviewTheme();
  const base = pressed ? theme.accent.pressed : hovered ? theme.accent.hover : theme.accent.base;
  const grains = useMemo(() => [
    [13, 18, 0.7], [28, 66, 0.5], [44, 32, 0.65], [61, 78, 0.55], [75, 21, 0.6], [89, 56, 0.5],
  ] as const, []);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="previewPrimaryHighlight" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.07} />
            <Stop offset="0.46" stopColor="#FFFFFF" stopOpacity={0.025} />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" rx={previewRadii.md} fill={base} />
        <Rect x="0" y="0" width="100%" height="100%" rx={previewRadii.md} fill="url(#previewPrimaryHighlight)" />
        <Rect x="1" y="1" width="99%" height="97%" rx={previewRadii.md} fill="none" stroke="#FFFFFF" strokeOpacity={0.13} />
        {grains.map(([x, y, r]) => <Circle key={`${x}-${y}`} cx={`${x}%`} cy={`${y}%`} r={r} fill="#FFFFFF" opacity={0.06} />)}
      </Svg>
    </View>
  );
}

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
  const [hovered, setHovered] = useState(false);
  const height = Math.max(previewControlSizes.minimumTouch, heights[size]);

  const palette = variant === 'primary' || variant === 'flat-primary'
    ? { background: theme.accent.base, border: theme.accent.base, text: '#FFFFFF' }
    : variant === 'public-primary'
      ? { background: previewPublicPalette.forest, border: previewPublicPalette.forest, text: '#FFFFFF' }
    : variant === 'destructive-filled'
      ? { background: theme.status.error, border: theme.status.error, text: '#FFFFFF' }
    : variant === 'destructive'
      ? { background: 'transparent', border: theme.status.error, text: theme.status.error }
      : variant === 'secondary'
        ? { background: theme.colors.surface, border: theme.colors.border, text: theme.colors.text }
        : { background: 'transparent', border: 'transparent', text: theme.accent.foreground };

  return (
    <Pressable
      {...props}
      disabled={disabled}
      accessibilityRole="button"
      onHoverIn={(event) => { setHovered(true); props.onHoverIn?.(event); }}
      onHoverOut={(event) => { setHovered(false); props.onHoverOut?.(event); }}
      style={({ pressed }) => [
        styles.base,
        { minHeight: height, backgroundColor: palette.background, borderColor: palette.border, opacity: disabled ? 0.5 : 1 },
        fullWidth && styles.fullWidth,
        pressed && !disabled && { transform: [{ scale: 0.985 }] },
        pressed && variant !== 'primary' && variant !== 'public-primary' && variant !== 'flat-primary' && { opacity: 0.76 },
        pressed && variant === 'flat-primary' && { backgroundColor: theme.accent.pressed },
        pressed && variant === 'destructive-filled' && { opacity: 0.88 },
        pressed && variant === 'public-primary' && { backgroundColor: previewPublicPalette.forestDeep },
        style,
      ]}
    >
      {({ pressed }) => (
        <>
          {variant === 'primary' ? <PrimaryButtonFill hovered={hovered} pressed={pressed} /> : null}
          <View style={styles.content}>
            {icon}
            <PreviewText variant="label" style={{ color: palette.text, textAlign: 'center' }}>{children}</PreviewText>
          </View>
        </>
      )}
    </Pressable>
  );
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
        pressed && { opacity: 0.82, transform: [{ scale: 0.96 }] },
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
        pressed && !disabled && { transform: [{ scale: 0.96 }], opacity: 0.84 },
        disabled && { opacity: 0.9 },
      ]}
    >
      {icon}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden', borderWidth: 1, borderRadius: previewRadii.md,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: previewSpacing.md,
  },
  fullWidth: { alignSelf: 'stretch' },
  content: { minHeight: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: previewSpacing.xs, zIndex: 1 },
  iconButton: {
    width: previewControlSizes.minimumTouch, height: previewControlSizes.minimumTouch,
    borderRadius: previewRadii.pill, alignItems: 'center', justifyContent: 'center',
  },
  circularAction: { alignItems: 'center', justifyContent: 'center' },
});
