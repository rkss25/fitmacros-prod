import { isValidElement, type ReactNode } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { controlTokens, radiusTokens, spacingTokens } from '../../design/tokens';
import { useFitmacrosTheme } from '../../design/ThemeProvider';
import { Pressable, type PressableProps } from './Pressable';
import { Text } from './Text';
import {
  getButtonVisualHeight,
  normalizeButtonSize,
  normalizeButtonVariant,
  type ButtonSize,
  type ButtonVariant,
} from './primitiveContracts';

export type ButtonProps = Omit<PressableProps, 'children' | 'style' | 'visualHeight'> & {
  children: ReactNode;
  variant?: ButtonVariant | 'ghost' | 'compactUtility' | 'publicPrimary' | 'publicSecondary';
  size?: ButtonSize | 'compact' | 'md';
  fullWidth?: boolean;
  pill?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  children,
  variant = 'primary',
  size = 'normal',
  fullWidth = false,
  pill = false,
  disabled = false,
  style,
  accessibilityLabel,
  motion = 'standard',
  ...props
}: ButtonProps) {
  const theme = useFitmacrosTheme();
  const resolvedVariant = normalizeButtonVariant(variant);
  const resolvedSize = normalizeButtonSize(size);
  const visualHeight = getButtonVisualHeight(resolvedSize);
  const palette = getVariantPalette(resolvedVariant, theme.colors);

  return (
    <Pressable
      {...props}
      accessibilityLabel={
        accessibilityLabel || (typeof children === 'string' ? children : undefined)
      }
      disabled={disabled}
      motion={motion}
      visualHeight={visualHeight}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: visualHeight,
          paddingHorizontal: controlTokens.buttonPaddingX[resolvedSize],
          borderRadius: pill ? radiusTokens.pill : radiusTokens.md,
          backgroundColor: pressed ? palette.pressedBackground : palette.background,
          borderColor: palette.border,
          opacity: disabled ? 0.52 : 1,
          width: fullWidth ? '100%' : undefined,
        },
        style,
      ]}
    >
      {typeof children === 'string' || typeof children === 'number' ? (
        <Text variant="button" style={{ color: palette.foreground }}>
          {children}
        </Text>
      ) : isValidElement(children) ? (
        children
      ) : (
        children
      )}
    </Pressable>
  );
}

function getVariantPalette(
  variant: ButtonVariant,
  colors: ReturnType<typeof useFitmacrosTheme>['colors']
) {
  switch (variant) {
    case 'danger':
      return {
        background: colors.danger,
        pressedBackground: colors.danger,
        foreground: '#FFFFFF',
        border: 'transparent',
      };
    case 'premium':
      return {
        background: colors.premium,
        pressedBackground: colors.premium,
        foreground: colors.accentContrast,
        border: 'transparent',
      };
    case 'plain':
      return {
        background: 'transparent',
        pressedBackground: colors.buttonBackground,
        foreground: colors.text,
        border: 'transparent',
      };
    case 'secondary':
      return {
        background: colors.surface,
        pressedBackground: colors.surfaceSubtle,
        foreground: colors.text,
        border: colors.border,
      };
    case 'bordered':
      return {
        background: colors.surface,
        pressedBackground: colors.surfaceSubtle,
        foreground: colors.text,
        border: colors.divider,
      };
    case 'primary':
    default:
      return {
        background: colors.accent,
        pressedBackground: colors.accentStrong,
        foreground: colors.accentContrast,
        border: 'transparent',
      };
  }
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacingTokens.sm,
  },
});
