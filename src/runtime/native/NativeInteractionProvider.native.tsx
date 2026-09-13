import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { ReducedMotionConfig, ReduceMotion } from 'react-native-reanimated';

export type NativeInteractionProviderProps = {
  children: ReactNode;
};

/**
 * Native-only interaction root.
 *
 * Gesture Handler must own a native root and Keyboard Controller needs a
 * provider above form/composer surfaces. Keyboard preloading is deliberately
 * disabled so startup never flashes or warms the keyboard before user intent.
 */
export default function NativeInteractionProvider({ children }: NativeInteractionProviderProps) {
  return (
    <GestureHandlerRootView style={styles.root}>
      <ReducedMotionConfig mode={ReduceMotion.System} />
      <KeyboardProvider preload={false}>{children}</KeyboardProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
