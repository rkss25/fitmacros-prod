import { useState, type ReactNode } from 'react';
import { Modal, StyleSheet, View } from 'react-native';

import { usePreviewViewport } from '../interaction/viewport/PreviewViewportProvider';
import { resolvePreviewKeyboardVisibleFrame } from '../interaction/viewport/viewportModel';

/**
 * Canonical edge-to-edge camera presentation for Preview Photo and Barcode.
 * The rendered modal root is the positioning coordinate system, not the
 * underlying screen or a focused child's keyboard translation.
 */
export function FullScreenCaptureModal({
  onClose,
  children,
}: {
  onClose: () => void;
  children: (frame: { height: number; keyboardBottomInset: number }) => ReactNode;
}) {
  const viewport = usePreviewViewport();
  const [rootHeight, setRootHeight] = useState(0);
  const visibleFrame = resolvePreviewKeyboardVisibleFrame(viewport);
  const height = rootHeight || viewport.layout.height;
  const keyboardBottomInset = viewport.keyboard.visible
    ? Math.max(0, height - Math.min(height, visibleFrame.bottom))
    : 0;

  return (
    <Modal
      visible
      transparent={false}
      animationType="none"
      presentationStyle="fullScreen"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <View
        style={styles.root}
        onLayout={(event) => {
          const next = Math.round(event.nativeEvent.layout.height);
          if (next > 0) setRootHeight((previous) => previous === next ? previous : next);
        }}
      >
        {children({ height, keyboardBottomInset })}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0B0D0C', overflow: 'hidden' },
});
