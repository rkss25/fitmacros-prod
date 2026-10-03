import { forwardRef, type PropsWithChildren } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';

import { previewAuthenticatedSurfaceGeometry, previewRadii } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';

export type PreviewSurfaceVariant = 'section' | 'elevated' | 'hero' | 'today' | 'transparent';

type PreviewSurfaceProps = PropsWithChildren<ViewProps & {
  variant?: PreviewSurfaceVariant;
}>;

/**
 * Canonical authenticated surface owner.
 *
 * The "today" variant is the visual calibration baseline: borderless,
 * 22px geometry, surfaceHero fill and the shared Today edge shadow.
 * Higher-level cards/sections may add layout/padding, but must not
 * re-implement surface fill/border/radius/shadow ownership.
 */
export const PreviewSurface = forwardRef<View, PreviewSurfaceProps>(function PreviewSurface(
  { children, variant = 'section', style, ...props },
  ref,
) {
  const theme = usePreviewTheme();
  const bordered = variant === 'section' || variant === 'elevated' || variant === 'hero';
  const surfaceStyle = variant === 'today'
    ? { backgroundColor: theme.colors.surfaceHero, borderColor: 'transparent' }
    : variant === 'transparent'
      ? { backgroundColor: 'transparent', borderColor: 'transparent' }
      : variant === 'hero'
        ? { backgroundColor: theme.colors.surfaceHero, borderColor: theme.colors.borderStrong }
        : { backgroundColor: theme.colors.surfaceSection, borderColor: theme.colors.border };
  const shadow = variant === 'today'
    ? theme.shadows.todaySurface
    : variant === 'hero'
      ? theme.shadows.raised
      : variant === 'elevated'
        ? theme.shadows.subtle
        : undefined;

  return (
    <View
      ref={ref}
      {...props}
      style={[
        styles.base,
        bordered && styles.bordered,
        variant === 'today' && styles.today,
        variant === 'transparent' && styles.transparent,
        surfaceStyle,
        shadow,
        style,
      ]}
    >
      {children}
    </View>
  );
});

const styles = StyleSheet.create({
  base: {
    borderRadius: previewRadii.card,
  },
  bordered: {
    borderWidth: 1,
  },
  today: {
    borderWidth: 0,
    borderRadius: previewAuthenticatedSurfaceGeometry.primaryRadius,
  },
  transparent: {
    borderWidth: 0,
  },
});
