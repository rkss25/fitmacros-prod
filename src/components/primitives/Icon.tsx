import type { ComponentType } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { iconTokens } from '../../design/tokens';
import { useFitmacrosTheme } from '../../design/ThemeProvider';
import type { IconSizeRole, IconStrokeRole } from './primitiveContracts';

export type IconSourceProps = {
  size?: number;
  color?: string;
  strokeWidth?: number;
};

export type IconProps = {
  source: ComponentType<IconSourceProps>;
  size?: number;
  sizeRole?: IconSizeRole;
  color?: string;
  strokeWidth?: number;
  strokeRole?: IconStrokeRole;
  label?: string;
  style?: StyleProp<ViewStyle>;
};

export function Icon({
  source: Source,
  size,
  sizeRole = 'standard',
  color,
  strokeWidth,
  strokeRole = 'regular',
  label,
  style,
}: IconProps) {
  const theme = useFitmacrosTheme();
  const resolvedSize = size ?? iconTokens.sizes[sizeRole];
  const resolvedStrokeWidth = strokeWidth ?? iconTokens.strokeWidths[strokeRole];

  return (
    <View
      accessible={Boolean(label)}
      accessibilityLabel={label}
      accessibilityRole={label ? 'image' : undefined}
      importantForAccessibility={label ? 'auto' : 'no-hide-descendants'}
      style={[styles.root, { width: resolvedSize, height: resolvedSize }, style]}
    >
      <Source
        size={resolvedSize}
        color={color || theme.colors.text}
        strokeWidth={resolvedStrokeWidth}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
