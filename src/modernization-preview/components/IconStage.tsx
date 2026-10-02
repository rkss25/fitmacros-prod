import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

export function IconStage({ children, size = 22, offsetX = 0, offsetY = 0, style }: { children: ReactNode; size?: number; offsetX?: number; offsetY?: number; style?: StyleProp<ViewStyle> }) {
  const offsetStyle: ViewStyle | undefined = offsetX || offsetY ? { transform: [{ translateX: offsetX }, { translateY: offsetY }] } : undefined;
  return <View pointerEvents="none" style={[styles.stage, { width: size, height: size }, offsetStyle, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  stage: { flexShrink: 0, alignItems: 'center', justifyContent: 'center' },
});
