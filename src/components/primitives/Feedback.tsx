import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { radiusTokens, spacingTokens } from '../../design/tokens';
import { useFitmacrosTheme } from '../../design/ThemeProvider';
import { Text } from './Text';

export type FeedbackVariant = 'info' | 'success' | 'warning' | 'error';

export type FeedbackProps = {
  message: string;
  variant?: FeedbackVariant;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

export function Feedback({
  message,
  variant = 'info',
  style,
  accessibilityLabel,
}: FeedbackProps) {
  const theme = useFitmacrosTheme();
  const palette = getPalette(variant, theme.colors);

  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel || message}
      accessibilityLiveRegion={variant === 'error' ? 'assertive' : 'polite'}
      style={[
        styles.root,
        { backgroundColor: palette.background, borderColor: palette.border },
        style,
      ]}
    >
      <Text variant="bodySmall" style={{ color: palette.foreground }}>
        {message}
      </Text>
    </View>
  );
}

function getPalette(
  variant: FeedbackVariant,
  colors: ReturnType<typeof useFitmacrosTheme>['colors']
) {
  switch (variant) {
    case 'success':
      return { background: colors.accentSoft, border: colors.success, foreground: colors.text };
    case 'warning':
      return { background: colors.surfaceStrong, border: colors.feedbackWarning, foreground: colors.text };
    case 'error':
      return { background: colors.surfaceStrong, border: colors.danger, foreground: colors.danger };
    case 'info':
    default:
      return { background: colors.surfaceSubtle, border: colors.border, foreground: colors.textSecondary };
  }
}

const styles = StyleSheet.create({
  root: {
    borderRadius: radiusTokens.md,
    borderWidth: 1,
    paddingHorizontal: spacingTokens.md,
    paddingVertical: spacingTokens.sm,
    width: '100%',
  },
});
