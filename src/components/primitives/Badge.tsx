import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { radiusTokens, spacingTokens } from '../../design/tokens';
import { useFitmacrosTheme } from '../../design/ThemeProvider';
import { Text } from './Text';

export type BadgeVariant = 'neutral' | 'accent' | 'success' | 'warning' | 'error' | 'premium';

export type BadgeProps = {
  label: string;
  variant?: BadgeVariant;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

export function Badge({
  label,
  variant = 'neutral',
  style,
  accessibilityLabel,
}: BadgeProps) {
  const theme = useFitmacrosTheme();
  const palette = getPalette(variant, theme.colors);

  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel || label}
      style={[
        styles.root,
        { backgroundColor: palette.background, borderColor: palette.border },
        style,
      ]}
    >
      <Text variant="caption" style={{ color: palette.foreground }}>
        {label}
      </Text>
    </View>
  );
}

function getPalette(
  variant: BadgeVariant,
  colors: ReturnType<typeof useFitmacrosTheme>['colors']
) {
  switch (variant) {
    case 'accent':
      return { background: colors.accentSoft, border: colors.accent, foreground: colors.accent };
    case 'success':
      return { background: colors.accentSoft, border: colors.success, foreground: colors.success };
    case 'warning':
      return { background: colors.surfaceStrong, border: colors.feedbackWarning, foreground: colors.text };
    case 'error':
      return { background: colors.surfaceStrong, border: colors.danger, foreground: colors.danger };
    case 'premium':
      return { background: colors.premiumSoft, border: colors.premium, foreground: colors.premium };
    case 'neutral':
    default:
      return { background: colors.surfaceSubtle, border: colors.divider, foreground: colors.textSecondary };
  }
}

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: radiusTokens.pill,
    borderWidth: 1,
    minHeight: 24,
    paddingHorizontal: spacingTokens.sm,
    paddingVertical: 3,
  },
});
