import {
  StyleSheet,
  View,
  type StyleProp,
  type ViewProps,
  type ViewStyle,
} from 'react-native';

import { radiusTokens, spacingTokens } from '../../design/tokens';
import { useFitmacrosTheme } from '../../design/ThemeProvider';

export type CardVariant = 'default' | 'subtle' | 'flat' | 'hero' | 'soft' | 'dashed' | 'outline' | 'grouped' | 'emphasis';

export type CardProps = Omit<ViewProps, 'style'> & {
  variant?: CardVariant;
  padding?: number;
  style?: StyleProp<ViewStyle>;
};

export function Card({
  variant = 'default',
  padding = spacingTokens.card,
  style,
  ...props
}: CardProps) {
  const theme = useFitmacrosTheme();
  const variantStyle = getVariantStyle(variant, theme);

  return (
    <View
      {...props}
      style={[
        styles.base,
        { padding, borderRadius: radiusTokens.card },
        variantStyle,
        style,
      ]}
    />
  );
}

function getVariantStyle(
  variant: CardVariant,
  theme: ReturnType<typeof useFitmacrosTheme>
): ViewStyle {
  const shadow = variant === 'hero' ? theme.shadows.md : theme.shadows.sm;
  const shadowStyle: ViewStyle = {
    shadowColor: theme.mode === 'dark' ? '#000000' : '#0f172a',
    shadowOpacity: shadow.opacity,
    shadowRadius: shadow.radius,
    shadowOffset: { width: 0, height: shadow.offsetY },
    elevation: shadow.elevation,
  };

  switch (variant) {
    case 'grouped':
      return {
        backgroundColor: theme.semantic.groupSurface,
        borderColor: 'transparent',
        borderWidth: 0,
      };
    case 'emphasis':
      return {
        backgroundColor: theme.semantic.raisedSurface,
        borderColor: theme.colors.divider,
        borderWidth: 1,
      };
    case 'subtle':
      return {
        backgroundColor: theme.colors.surface,
        borderColor: theme.colors.divider,
        borderWidth: 1,
      };
    case 'flat':
    case 'outline':
      return {
        backgroundColor: 'transparent',
        borderColor: theme.colors.divider,
        borderWidth: 1,
      };
    case 'soft':
      return {
        backgroundColor: theme.colors.surfaceStrong,
        borderColor: theme.colors.divider,
        borderWidth: 1,
      };
    case 'dashed':
      return {
        backgroundColor: theme.colors.surface,
        borderColor: theme.colors.border,
        borderStyle: 'dashed',
        borderWidth: 1,
      };
    case 'hero':
      return {
        backgroundColor: theme.colors.surface,
        borderColor: theme.colors.border,
        borderWidth: 1,
        ...shadowStyle,
      };
    case 'default':
    default:
      return {
        backgroundColor: theme.colors.surface,
        borderColor: theme.colors.border,
        borderWidth: 1,
        ...shadowStyle,
      };
  }
}

const styles = StyleSheet.create({
  base: {
    minWidth: 0,
    width: '100%',
  },
});
