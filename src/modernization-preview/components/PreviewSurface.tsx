import { forwardRef, type PropsWithChildren } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';

import { previewAuthenticatedSurfaceGeometry } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';

export type PreviewSurfaceVariant = 'primary' | 'floating' | 'transparent';

type PreviewSurfaceProps = PropsWithChildren<ViewProps & {
  variant?: PreviewSurfaceVariant;
}>;

/**
 * Canonical authenticated surface owner.
 *
 * "primary" owns ordinary authenticated section/list/entry wrappers:
 * bright neutral surfaceEntry fill, 22px geometry and the shared authenticated edge lift.
 * Hero composition deliberately owns its separate surfaceHero/gradient treatment.
 * "floating" owns elevated app surfaces such as transient docks and action feedback.
 * Higher-level components own composition/behavior only; they must not recreate
 * fill/border/radius/shadow rules.
 */
export const PreviewSurface = forwardRef<View, PreviewSurfaceProps>(function PreviewSurface(
  { children, variant = 'primary', style, ...props },
  ref,
) {
  const theme = usePreviewTheme();
  const floating = variant === 'floating';
  const transparent = variant === 'transparent';

  return (
    <View
      ref={ref}
      {...props}
      style={[
        styles.base,
        transparent
          ? { backgroundColor: 'transparent' }
          : floating
            ? { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border }
            : { backgroundColor: theme.colors.surfaceEntry },
        floating && styles.floating,
        floating ? theme.shadows.raised : !transparent ? theme.shadows.authenticatedSurface : undefined,
        transparent && styles.transparent,
        style,
      ]}
    >
      {children}
    </View>
  );
});

const styles = StyleSheet.create({
  base: {
    borderRadius: previewAuthenticatedSurfaceGeometry.primaryRadius,
  },
  floating: {
    borderWidth: StyleSheet.hairlineWidth,
  },
  transparent: {
    borderWidth: 0,
  },
});
