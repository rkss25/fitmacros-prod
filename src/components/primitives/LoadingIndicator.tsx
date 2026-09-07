import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { spacingTokens } from '../../design/tokens';
import { useFitmacrosTheme } from '../../design/ThemeProvider';
import { Text } from './Text';

export type LoadingIndicatorProps = {
  accessibilityLabel?: string;
  label?: string;
  size?: 'small' | 'large';
  style?: StyleProp<ViewStyle>;
};

export function LoadingIndicator({
  accessibilityLabel,
  label = 'Loading',
  size = 'small',
  style,
}: LoadingIndicatorProps) {
  const theme = useFitmacrosTheme();

  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel || label || 'Loading'}
      accessibilityState={{ busy: true }}
      style={[styles.root, style]}
    >
      <ActivityIndicator color={theme.colors.accent} size={size} />
      {label ? <Text variant="caption" tone="muted">{label}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacingTokens.sm,
    justifyContent: 'center',
  },
});
