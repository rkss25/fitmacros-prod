import type { ComponentType } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useFitmacrosTheme } from '../../design/ThemeProvider';

export type IconSourceProps = {
  size?: number;
  color?: string;
  strokeWidth?: number;
};

export type IconProps = {
  source: ComponentType<IconSourceProps>;
  size?: number;
  color?: string;
  strokeWidth?: number;
  label?: string;
  style?: StyleProp<ViewStyle>;
};

export function Icon({
  source: Source,
  size = 20,
  color,
  strokeWidth = 2,
  label,
  style,
}: IconProps) {
  const theme = useFitmacrosTheme();

  return (
    <View
      accessible={Boolean(label)}
      accessibilityLabel={label}
      accessibilityRole={label ? 'image' : undefined}
      importantForAccessibility={label ? 'auto' : 'no-hide-descendants'}
      style={[styles.root, { width: size, height: size }, style]}
    >
      <Source size={size} color={color || theme.colors.text} strokeWidth={strokeWidth} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
